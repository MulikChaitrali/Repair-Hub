import { Component, OnInit, ElementRef, ViewChild, PLATFORM_ID, inject, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { GoogleGenAI } from '@google/genai';
import { DashboardStats, Serviceman, User, Booking, Message } from './types';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  styles: [`
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in-up {
      animation: fadeInUp 0.4s ease-out forwards;
      opacity: 0; /* Start hidden */
    }
  `],
  template: `
    <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto">
        
        <!-- Header -->
        <div class="flex items-center justify-between mb-8">
            <div class="flex items-center gap-4">
                <button (click)="goBack()" class="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <span class="material-icons text-gray-600">arrow_back</span>
                </button>
                <div>
                    <h1 class="text-3xl font-display font-bold text-gray-900">
                        @if (showProfile()) { My Profile }
                        @else if (auth.currentUser()?.role === 'admin') { Admin Dashboard }
                        @else if (auth.currentUser()?.role === 'serviceman') { Partner Dashboard }
                        @else { My Repair Hub }
                    </h1>
                    <p class="text-gray-500">
                        @if (showProfile()) { Manage your account settings }
                        @else { Welcome back, {{ auth.currentUser()?.name || 'User' }} }
                    </p>
                </div>
            </div>
            <div class="flex gap-3">
                @if (!showProfile()) {
                    <button routerLink="/news" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm font-medium flex items-center gap-2">
                        <span class="material-icons text-sm">article</span>
                        News
                    </button>
                    <button routerLink="/bookings" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm font-medium flex items-center gap-2">
                        <span class="material-icons text-sm">event_note</span>
                        My Bookings
                    </button>
                    <button (click)="openProfile()" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm font-medium flex items-center gap-2">
                        <span class="material-icons text-sm">person</span>
                        Profile
                    </button>
                }
                <button (click)="logout()" class="px-4 py-2 bg-red-50 border border-red-100 text-red-600 rounded-xl hover:bg-red-100 transition-colors shadow-sm font-medium">
                    Sign Out
                </button>
            </div>
        </div>

        <!-- PROFILE VIEW -->
        @if (showProfile()) {
            <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden max-w-2xl mx-auto animate-fade-in-up">
                <div class="p-8">
                    <div class="flex items-center gap-6 mb-8">
                        <div class="w-24 h-24 rounded-2xl bg-green-50 flex items-center justify-center text-4xl font-bold text-green-600 border-2 border-green-100">
                            {{ auth.currentUser()?.name?.charAt(0) }}
                        </div>
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900">{{ auth.currentUser()?.name }}</h2>
                            <p class="text-gray-500">{{ auth.currentUser()?.email }}</p>
                            <span class="mt-2 inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full uppercase tracking-wider">
                                {{ auth.currentUser()?.role }}
                            </span>
                        </div>
                    </div>

                    <form (ngSubmit)="saveProfile()" class="space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label for="profile-name" class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                                <input id="profile-name" [(ngModel)]="editUser.name" name="name" type="text" class="w-full rounded-xl border-gray-200 bg-gray-50 p-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
                            </div>
                            <div>
                                <label for="profile-email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                <input id="profile-email" [(ngModel)]="editUser.email" name="email" type="email" class="w-full rounded-xl border-gray-200 bg-gray-50 p-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
                            </div>
                            <div>
                                <label for="profile-city" class="block text-sm font-medium text-gray-700 mb-2">City</label>
                                <input id="profile-city" [(ngModel)]="editUser.city" name="city" type="text" class="w-full rounded-xl border-gray-200 bg-gray-50 p-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
                            </div>
                            <div>
                                <label for="profile-country" class="block text-sm font-medium text-gray-700 mb-2">Country</label>
                                <input id="profile-country" [(ngModel)]="editUser.country" name="country" type="text" class="w-full rounded-xl border-gray-200 bg-gray-50 p-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
                            </div>
                        </div>
                        
                        <div class="pt-6 border-t border-gray-100 flex justify-end gap-3">
                            <button type="button" (click)="showProfile.set(false)" class="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50">Cancel</button>
                            <button type="submit" class="px-6 py-2.5 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 shadow-lg shadow-green-600/20">Save Changes</button>
                        </div>
                    </form>
                </div>
            </div>
        } @else {
            <!-- ADMIN DASHBOARD -->
            @if (auth.currentUser()?.role === 'admin') {
            <!-- Stats Cards -->
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-2xl font-bold text-gray-900">Overview</h2>
                <div>
                    <input type="file" #fileInput (change)="onFileSelected($event)" accept=".csv, .xlsx, .xls" class="hidden">
                    <button (click)="fileInput.click()" class="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-sm font-medium flex items-center gap-2">
                        <span class="material-icons text-sm">upload_file</span>
                        Upload Servicemen Data
                    </button>
                    @if (uploadMessage()) {
                        <p class="text-sm mt-2 text-green-600">{{ uploadMessage() }}</p>
                    }
                </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up" style="animation-delay: 0ms">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Repairs Completed</h3>
                    <div class="p-2 bg-green-50 rounded-lg text-green-600">
                        <span class="material-icons">build</span>
                    </div>
                </div>
                <p class="text-3xl font-bold text-gray-900">{{ stats?.repairsCompleted }}</p>
                <p class="text-sm text-green-600 mt-2 flex items-center">
                    <span class="material-icons text-xs mr-1">arrow_upward</span> 12% from last month
                </p>
              </div>
              
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up" style="animation-delay: 100ms">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Items Reused</h3>
                    <div class="p-2 bg-green-50 rounded-lg text-green-600">
                        <span class="material-icons">recycling</span>
                    </div>
                </div>
                <p class="text-3xl font-bold text-gray-900">{{ stats?.itemsReused }}</p>
                <p class="text-sm text-green-600 mt-2 flex items-center">
                    <span class="material-icons text-xs mr-1">arrow_upward</span> 8% from last month
                </p>
              </div>
              
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up" style="animation-delay: 200ms">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Active Experts</h3>
                    <div class="p-2 bg-orange-50 rounded-lg text-orange-600">
                        <span class="material-icons">engineering</span>
                    </div>
                </div>
                <p class="text-3xl font-bold text-gray-900">38</p>
                <p class="text-sm text-gray-500 mt-2">Across 12 cities</p>
              </div>
            </div>

            <!-- Charts -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up" style="animation-delay: 300ms">
                <h3 class="text-lg font-bold text-gray-900 mb-6">Repair Types Distribution</h3>
                <div class="relative h-64">
                  <canvas #pieCanvas></canvas>
                </div>
              </div>
              
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up" style="animation-delay: 400ms">
                <h3 class="text-lg font-bold text-gray-900 mb-6">Monthly Activity</h3>
                <div class="relative h-64">
                  <canvas #barCanvas></canvas>
                </div>
              </div>
            </div>
        }

        <!-- CUSTOMER DASHBOARD -->
        @if (auth.currentUser()?.role === 'customer') {
            <div class="space-y-8">
                <!-- Hero Section for Customer -->
                <div class="bg-gradient-to-br from-green-600 to-green-700 p-10 rounded-[3rem] text-white shadow-2xl shadow-green-600/20 relative overflow-hidden animate-fade-in">
                    <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div class="absolute bottom-0 left-0 w-64 h-64 bg-green-400/20 rounded-full -ml-32 -mb-32 blur-3xl"></div>
                    
                    <div class="relative z-10 max-w-2xl">
                        <h1 class="text-4xl md:text-5xl font-bold mb-4 leading-tight">Welcome back, {{ auth.currentUser()?.name }}!</h1>
                        <p class="text-green-100 text-lg mb-8 opacity-90">Need help with a repair? Our AI assistant can diagnose your issue in seconds, or you can find a verified expert nearby.</p>
                        
                        <div class="flex flex-wrap gap-4">
                            <button (click)="toggleAIDiagnosis()" class="px-8 py-4 bg-white text-green-600 rounded-2xl font-bold hover:bg-green-50 transition-all shadow-xl flex items-center gap-2 group">
                                <span class="material-icons group-hover:rotate-12 transition-transform">psychology</span>
                                Open AI Assistant
                            </button>
                            <div class="flex-1 hidden md:block"></div>
                            <div class="relative w-full md:w-72">
                                <span class="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-green-300">search</span>
                                <input 
                                    [(ngModel)]="cityFilter"
                                    type="text" 
                                    placeholder="Search experts or city..." 
                                    class="w-full bg-white/10 border border-white/20 rounded-2xl pl-12 pr-4 py-4 text-sm text-white placeholder:text-green-200 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all backdrop-blur-md"
                                >
                            </div>
                        </div>
                    </div>
                </div>


                <!-- Servicemen List Section -->
                <div class="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 animate-fade-in-up" style="animation-delay: 100ms">
                    <div class="flex items-center justify-between mb-8">
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900">Verified Repair Experts</h2>
                            <p class="text-sm text-gray-500">Found {{ filteredServicemen().length }} experts matching your criteria</p>
                        </div>
                        <div class="flex gap-2">
                            <button class="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                                <span class="material-icons">grid_view</span>
                            </button>
                            <button class="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                                <span class="material-icons">list</span>
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" #cardsContainer>
                        @for (serviceman of filteredServicemen(); track serviceman.id; let i = $index) {
                            <div class="group bg-gray-50 hover:bg-white border border-gray-100 hover:border-green-200 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up" [style.animation-delay]="(i * 30) + 'ms'">
                                <div class="flex items-start justify-between mb-4">
                                    <div class="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-xl font-bold text-green-600 shadow-sm group-hover:bg-green-600 group-hover:text-white transition-all">
                                        {{ serviceman.name.charAt(0) }}
                                    </div>
                                    <div class="flex items-center bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-sm">
                                        <span class="material-icons text-yellow-500 text-sm mr-1">star</span>
                                        <span class="text-sm font-bold text-gray-700">{{ serviceman.rating | number:'1.1-1' }}</span>
                                    </div>
                                </div>
                                
                                <h3 class="text-lg font-bold text-gray-900 mb-1 group-hover:text-green-600 transition-colors">{{ serviceman.name }}</h3>
                                <p class="text-xs text-gray-500 flex items-center gap-1 mb-4">
                                    <span class="material-icons text-xs">location_on</span>
                                    {{ serviceman.address }}
                                </p>

                                <div class="space-y-3 mb-6">
                                    <div class="flex flex-wrap gap-1">
                                        @for (spec of serviceman.specializations; track spec) {
                                            <span class="text-[10px] bg-white border border-gray-100 text-gray-600 px-2 py-0.5 rounded-md">{{ spec }}</span>
                                        }
                                    </div>
                                    <p class="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                                        {{ serviceman.eligibleCriteria }}
                                    </p>
                                </div>

                                <div class="flex items-center gap-3">
                                    <a [routerLink]="['/profile', serviceman.id]" class="flex-1 text-center bg-white border border-gray-200 hover:border-green-600 hover:text-green-600 text-gray-700 py-2.5 rounded-xl text-sm font-bold transition-all">
                                        View Profile
                                    </a>
                                    <a [routerLink]="['/profile', serviceman.id]" class="w-10 h-10 flex items-center justify-center bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20">
                                        <span class="material-icons text-sm">chat</span>
                                    </a>
                                </div>
                            </div>
                        }
                    </div>
                </div>
            </div>
        }

        <!-- SERVICEMAN DASHBOARD -->
        @if (auth.currentUser()?.role === 'serviceman') {
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Profile Overview -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up">
                    <div class="text-center mb-6">
                        <div class="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-bold text-gray-400 border-4 border-white shadow-lg">
                            {{ auth.currentUser()?.name?.charAt(0) }}
                        </div>
                        <h2 class="text-xl font-bold text-gray-900">{{ auth.currentUser()?.name }}</h2>
                        <p class="text-sm text-gray-500">Verified Partner</p>
                    </div>
                    <div class="space-y-4">
                        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                            <span class="text-sm text-gray-600">Status</span>
                            <span class="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-lg">Online</span>
                        </div>
                        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                            <span class="text-sm text-gray-600">Rating</span>
                            <span class="font-bold text-gray-900 flex items-center">
                                4.8 <span class="material-icons text-yellow-500 text-sm ml-1">star</span>
                            </span>
                        </div>
                        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                            <span class="text-sm text-gray-600">Jobs Today</span>
                            <span class="font-bold text-gray-900">3</span>
                        </div>
                    </div>
                    <button class="w-full mt-6 py-2.5 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors">Edit Profile</button>
                </div>

                <!-- Job Requests -->
                <div class="lg:col-span-2 space-y-8">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up" style="animation-delay: 100ms">
                        <h3 class="font-bold text-gray-900 mb-6 text-lg">Recent Job Requests</h3>
                        <div class="space-y-4">
                            @if (bookings().length === 0) {
                                <div class="text-center text-gray-500 py-8">No job requests yet.</div>
                            }
                            @for (booking of bookings(); track booking.id) {
                                <div class="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in-up">
                                    <div class="flex items-start gap-4">
                                        <div class="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 shrink-0 mt-1">
                                            <span class="material-icons">build</span>
                                        </div>
                                        <div>
                                            <h4 class="font-bold text-gray-900">{{ booking.serviceType }}</h4>
                                            <p class="text-sm text-gray-600 mt-1">{{ booking.problemDescription }}</p>
                                            <div class="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
                                                <span class="flex items-center gap-1"><span class="material-icons text-[14px]">person</span> {{ booking.customerName }}</span>
                                                <span class="flex items-center gap-1"><span class="material-icons text-[14px]">location_on</span> {{ booking.address }}</span>
                                                <span class="flex items-center gap-1"><span class="material-icons text-[14px]">event</span> {{ booking.preferredDate | date }} at {{ booking.preferredTime }}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex gap-2 self-end md:self-center shrink-0">
                                        @if (booking.status === 'pending') {
                                            <button (click)="updateBookingStatus(booking.id, 'declined')" class="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-white">Decline</button>
                                            <button (click)="updateBookingStatus(booking.id, 'accepted')" class="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 shadow-sm">Accept</button>
                                        } @else {
                                            <span class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider"
                                                [class.bg-green-100]="booking.status === 'accepted'" [class.text-green-700]="booking.status === 'accepted'"
                                                [class.bg-red-100]="booking.status === 'declined'" [class.text-red-700]="booking.status === 'declined'">
                                                {{ booking.status }}
                                            </span>
                                        }
                                    </div>
                                </div>
                            }
                        </div>
                    </div>

                    <!-- Messages -->
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up" style="animation-delay: 200ms">
                        <h3 class="font-bold text-gray-900 mb-6 text-lg">Messages</h3>
                        <div class="space-y-4">
                            @if (conversations().length === 0) {
                                <div class="text-center text-gray-500 py-8">No messages yet.</div>
                            }
                            @for (conv of conversations(); track conv.id) {
                                <button 
                                    (click)="openChat(conv.senderId === auth.currentUser()?.id ? conv.receiverId : conv.senderId)"
                                    class="w-full text-left p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between cursor-pointer"
                                >
                                    <div class="flex items-center gap-4">
                                        <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                                            <span class="material-icons">person</span>
                                        </div>
                                        <div>
                                            <h4 class="font-bold text-gray-900">Customer</h4>
                                            <p class="text-sm text-gray-500 truncate max-w-[200px]">{{ conv.text }}</p>
                                        </div>
                                    </div>
                                    <div class="text-xs text-gray-400">
                                        {{ conv.createdAt | date:'short' }}
                                    </div>
                                </button>
                            }
                        </div>
                    </div>
                </div>
            </div>
            }
        }

        <!-- Chat Modal for Serviceman -->
        @if (showChatModal()) {
            <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div class="bg-white rounded-[2rem] max-w-lg w-full p-6 relative shadow-2xl flex flex-col h-[600px] max-h-[90vh]">
                    <div class="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                                <span class="material-icons">person</span>
                            </div>
                            <div>
                                <h3 class="font-bold text-gray-900">Customer</h3>
                            </div>
                        </div>
                        <button (click)="closeChatModal()" class="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <span class="material-icons">close</span>
                        </button>
                    </div>
                    
                    <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 rounded-xl mb-4">
                        @for (msg of activeMessages(); track msg.id) {
                            <div class="flex" [class.justify-end]="msg.senderId === auth.currentUser()?.id">
                                <div class="max-w-[80%] rounded-2xl px-4 py-2" [class.bg-green-600]="msg.senderId === auth.currentUser()?.id" [class.text-white]="msg.senderId === auth.currentUser()?.id" [class.bg-white]="msg.senderId !== auth.currentUser()?.id" [class.text-gray-900]="msg.senderId !== auth.currentUser()?.id" [class.border]="msg.senderId !== auth.currentUser()?.id" [class.border-gray-200]="msg.senderId !== auth.currentUser()?.id">
                                    <p class="text-sm">{{ msg.text }}</p>
                                    <p class="text-[10px] mt-1 text-right" [class.text-green-100]="msg.senderId === auth.currentUser()?.id" [class.text-gray-400]="msg.senderId !== auth.currentUser()?.id">
                                        {{ msg.createdAt | date:'shortTime' }}
                                    </p>
                                </div>
                            </div>
                        }
                    </div>
                    
                    <form (ngSubmit)="sendChatMessage()" class="flex gap-2">
                        <input type="text" [(ngModel)]="newChatMessage" name="newChatMessage" placeholder="Type a message..." class="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                        <button type="submit" [disabled]="!newChatMessage.trim() || isSendingMessage()" class="w-12 h-12 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition-colors disabled:opacity-50">
                            <span class="material-icons">send</span>
                        </button>
                    </form>
                </div>
            </div>
        }

        <!-- Floating AI Chatbot -->
        @if (auth.currentUser()?.role === 'customer') {
            <!-- Floating Button -->
            <button 
                (click)="toggleAIDiagnosis()" 
                class="fixed bottom-6 right-6 w-16 h-16 bg-green-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-green-700 transition-transform hover:scale-105 z-50"
                [class.hidden]="showAIDiagnosis()"
            >
                <span class="material-icons text-3xl">chat</span>
            </button>

            <!-- Floating Chat Window -->
            @if (showAIDiagnosis()) {
                <div class="fixed bg-white shadow-2xl border border-gray-100 z-50 flex flex-col overflow-hidden animate-fade-in-up transition-all duration-300" 
                     [ngClass]="isChatMaximized() ? 'inset-4 w-auto h-auto rounded-xl' : 'bottom-6 right-6 w-[400px] max-w-[calc(100vw-3rem)] h-[80vh] max-h-[600px] rounded-3xl'">
                    <!-- Header -->
                    <div class="bg-gradient-to-r from-green-600 to-green-700 p-4 flex items-center justify-between text-white">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                <span class="material-icons">psychology</span>
                            </div>
                            <div>
                                <h3 class="font-bold text-sm">AI Repair Assistant</h3>
                                <p class="text-[10px] text-green-100">Online | Instant Diagnosis</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button (click)="clearChatHistory()" class="p-1.5 hover:bg-white/20 rounded-full transition-colors flex items-center justify-center" title="Clear Chat">
                                <span class="material-icons text-sm">delete_sweep</span>
                            </button>
                            <select [(ngModel)]="language" class="bg-white/10 text-white text-[10px] border-none rounded focus:ring-0 py-1 px-2 cursor-pointer appearance-none">
                                <option value="English" class="text-gray-900">EN</option>
                                <option value="Hindi" class="text-gray-900">HI</option>
                                <option value="Marathi" class="text-gray-900">MR</option>
                            </select>
                            <button (click)="toggleChatMaximize()" class="p-1.5 hover:bg-white/20 rounded-full transition-colors flex items-center justify-center" title="Maximize/Restore">
                                <span class="material-icons text-sm">{{ isChatMaximized() ? 'close_fullscreen' : 'open_in_full' }}</span>
                            </button>
                            <button (click)="toggleAIDiagnosis()" class="p-1.5 hover:bg-white/20 rounded-full transition-colors flex items-center justify-center" title="Close">
                                <span class="material-icons text-sm">close</span>
                            </button>
                        </div>
                    </div>

                    <!-- Chat Area -->
                    <div class="flex-1 overflow-y-auto p-4 bg-gray-50 custom-scrollbar flex flex-col space-y-4">
                        @if (chatHistory().length === 0 && !loading()) {
                            <div class="h-full flex flex-col items-center justify-center text-center text-gray-400 p-6 m-auto">
                                <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-gray-100">
                                    <span class="material-icons text-3xl text-green-200">psychology</span>
                                </div>
                                <p class="text-sm font-medium text-gray-600">How can I help you?</p>
                                <p class="text-xs mt-2">Describe your broken device or appliance issue for instant troubleshooting.</p>
                            </div>
                        }

                        @for (chat of chatHistory(); track $index) {
                            @if (chat.query) {
                                <div class="self-end bg-green-600 text-white p-3 rounded-2xl rounded-tr-none text-sm shadow-sm max-w-[85%]">
                                    {{ chat.query }}
                                </div>
                            }
                            <div class="self-start bg-white text-gray-800 p-4 rounded-2xl rounded-tl-none text-sm border border-gray-200 shadow-sm max-w-[90%]">
                                <div class="flex items-center gap-2 mb-2">
                                    <span class="material-icons text-green-600 text-sm">psychology</span>
                                    <span class="font-bold text-[10px] uppercase tracking-wider text-green-600">AI Diagnosis</span>
                                </div>
                                <div class="prose prose-sm max-w-none" [innerHTML]="chat.response"></div>
                            </div>

                            @if (chat.recommended.length > 0) {
                                <div class="mt-4 animate-fade-in-up self-start w-full max-w-[90%]">
                                    <h4 class="text-xs font-bold text-gray-900 mb-2 flex items-center gap-1">
                                        <span class="material-icons text-green-600 text-xs">verified</span>
                                        Recommended Experts
                                    </h4>
                                    <div class="space-y-2">
                                        @for (s of chat.recommended; track s.id) {
                                            <div class="p-2.5 bg-white border border-gray-100 rounded-xl flex items-center justify-between hover:border-green-200 transition-colors shadow-sm">
                                                <div class="flex items-center gap-2">
                                                    <div class="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600 font-bold text-xs">
                                                        {{ s.name.charAt(0) }}
                                                    </div>
                                                    <div>
                                                        <p class="text-xs font-bold text-gray-900">{{ s.name }}</p>
                                                        <p class="text-[9px] text-gray-500 truncate max-w-[120px]">{{ s.specializations.join(', ') }}</p>
                                                    </div>
                                                </div>
                                                <a [routerLink]="['/profile', s.id]" class="px-2.5 py-1 bg-green-50 text-green-600 rounded-lg text-[10px] font-bold hover:bg-green-100 transition-colors">
                                                    View
                                                </a>
                                            </div>
                                        }
                                    </div>
                                </div>
                            }
                        }

                        @if (loading()) {
                            <div class="self-end bg-green-600 text-white p-3 rounded-2xl rounded-tr-none text-sm shadow-sm max-w-[85%]">
                                {{ lastQuery() }}
                            </div>
                            <div class="self-start bg-white text-gray-800 p-4 rounded-2xl rounded-tl-none text-sm border border-gray-200 shadow-sm max-w-[90%] flex items-center gap-2">
                                <div class="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                                <span class="text-gray-500 text-xs">Analyzing issue...</span>
                            </div>
                        }
                    </div>

                    <!-- Input Area -->
                    <div class="p-3 bg-white border-t border-gray-100">
                        <div class="relative flex items-end gap-2">
                            <textarea 
                                [(ngModel)]="query"
                                (keyup.enter)="$event.preventDefault(); askAI()"
                                placeholder="Type your issue here..." 
                                class="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-4 pr-10 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all resize-none min-h-[44px] max-h-[120px]"
                                rows="1"
                            ></textarea>
                            <button (click)="askAI()" [disabled]="loading() || !query.trim()" class="absolute right-2 bottom-2 w-8 h-8 flex items-center justify-center bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all disabled:opacity-50 shadow-sm">
                                @if (loading()) {
                                    <div class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                } @else {
                                    <span class="material-icons text-sm">send</span>
                                }
                            </button>
                        </div>
                    </div>
                </div>
            }
        }
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('pieCanvas') pieCanvas!: ElementRef;
  @ViewChild('barCanvas') barCanvas!: ElementRef;
  
  auth = inject(AuthService);
  router = inject(Router);
  stats: DashboardStats | null = null;
  private isBrowser: boolean;
  private platformId = inject(PLATFORM_ID);

  // Customer Dashboard State
  query = '';
  language = 'English';
  loading = signal(false);
  chatHistory = signal<{query: string, response: string, recommended: Serviceman[]}[]>([]);
  chatResponse = signal('');
  lastQuery = signal('');
  recommendedServicemen = signal<Serviceman[]>([]);
  servicemen = signal<Serviceman[]>([]);
  cityFilter = signal('');
  showProfile = signal(false);
  showAIDiagnosis = signal(false);
  isChatMaximized = signal(false);
  editUser: Partial<User> = {};

  // Serviceman Dashboard State
  bookings = signal<Booking[]>([]);
  conversations = signal<Message[]>([]);
  showChatModal = signal(false);
  activeChatUserId = signal<string | null>(null);
  activeMessages = signal<Message[]>([]);
  newChatMessage = '';
  isSendingMessage = signal(false);
  private chatInterval: ReturnType<typeof setInterval> | undefined;

  // Admin Dashboard State
  uploadMessage = signal('');

  async onFileSelected(event: Event) {
    const target = event.target as HTMLInputElement | null;
    const file = target?.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      this.uploadMessage.set('Uploading...');
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/serviceman/upload`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        this.uploadMessage.set(data.message);
        // Refresh stats if needed
        this.fetchStats();
      } else {
        this.uploadMessage.set(data.error || 'Upload failed');
      }
    } catch (e) {
      console.error('Upload error:', e);
      this.uploadMessage.set('Upload failed due to network error');
    }
    
    // Reset file input
    if (target) {
      target.value = '';
    }
  }

  filteredServicemen = computed(() => {
    const filter = this.cityFilter().toLowerCase();
    const all = [...this.servicemen()].sort((a, b) => (a.reports || 0) - (b.reports || 0));
    if (!filter) return all;
    return all.filter(s => 
        s.address.toLowerCase().includes(filter) || 
        s.name.toLowerCase().includes(filter)
    );
  });

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
        if (!this.auth.currentUser()) {
            this.router.navigate(['/login']);
        }
        Chart.register(...registerables);
    }
  }

  async ngOnInit() {
    const user = this.auth.currentUser();
    if (user?.role === 'admin') {
        await this.fetchStats();
        if (this.isBrowser) {
            // Small delay to ensure canvas is in DOM
            setTimeout(() => this.initCharts(), 100);
        }
    } else if (user?.role === 'customer') {
        await this.fetchServicemen();
        
        if (this.isBrowser) {
            const savedHistory = localStorage.getItem(`chatHistory_${user.id}`);
            if (savedHistory) {
                this.chatHistory.set(JSON.parse(savedHistory));
            } else {
                this.chatHistory.set([{
                    query: '',
                    response: `
                    <div class="space-y-2">
                        <p>Hello! I'm your <strong>AI Repair Assistant</strong>. How can I help you today?</p>
                        <p class="text-xs text-gray-500">You can ask me things like:</p>
                        <ul class="list-disc list-inside text-xs text-gray-500 ml-2">
                            <li>"My refrigerator is not cooling"</li>
                            <li>"How to fix a leaky faucet?"</li>
                            <li>"My smartphone screen is black"</li>
                        </ul>
                    </div>
                `,
                    recommended: []
                }]);
            }
        }
    } else if (user?.role === 'serviceman') {
        await this.fetchServicemanData();
    }
  }

  ngOnDestroy() {
    if (this.chatInterval) {
      clearInterval(this.chatInterval);
    }
  }

  goBack() {
    if (this.showProfile()) {
      this.showProfile.set(false);
    } else {
      window.history.back();
    }
  }

  logout() {
      this.auth.logout();
      window.location.href = '/'; // Simple redirect to home
  }

  // Admin Methods
  async fetchStats() {
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/dashboard/data`);
      this.stats = await res.json();
    } catch (e) {
      console.error('Failed to fetch dashboard data', e);
    }
  }

  initCharts() {
    if (!this.stats || !this.pieCanvas || !this.barCanvas) return;

    // Pie Chart
    new Chart(this.pieCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: this.stats.repairTypes.map((t) => t.type),
        datasets: [{
          data: this.stats.repairTypes.map((t) => t.count),
          backgroundColor: ['#15803D', '#16A34A', '#F59E0B', '#DC2626'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });

    // Bar Chart
    new Chart(this.barCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Repairs',
          data: [65, 59, 80, 81, 56, 55],
          backgroundColor: '#15803D',
          borderRadius: 4
        }, {
          label: 'Reused',
          data: [28, 48, 40, 19, 86, 27],
          backgroundColor: '#16A34A',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, grid: { display: false } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Customer Methods
  async fetchServicemen() {
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/serviceman/list`);
      const data = await res.json();
      this.servicemen.set(data);
    } catch (e) {
      console.error('Failed to fetch servicemen', e);
    }
  }

  toggleAIDiagnosis() {
    this.showAIDiagnosis.set(!this.showAIDiagnosis());
  }

  toggleChatMaximize() {
    this.isChatMaximized.set(!this.isChatMaximized());
  }

  clearChatHistory() {
    const user = this.auth.currentUser();
    if (user && this.isBrowser) {
        localStorage.removeItem(`chatHistory_${user.id}`);
    }
    this.chatHistory.set([{
        query: '',
        response: `
        <div class="space-y-2">
            <p>Hello! I'm your <strong>AI Repair Assistant</strong>. How can I help you today?</p>
            <p class="text-xs text-gray-500">You can ask me things like:</p>
            <ul class="list-disc list-inside text-xs text-gray-500 ml-2">
                <li>"My refrigerator is not cooling"</li>
                <li>"How to fix a leaky faucet?"</li>
                <li>"My smartphone screen is black"</li>
            </ul>
        </div>
    `,
        recommended: []
    }]);
  }

  async askAI() {
    if (!this.query.trim()) return;
    
    this.loading.set(true);
    this.lastQuery.set(this.query);
    this.chatResponse.set(''); 
    this.recommendedServicemen.set([]);

    try {
      const user = this.auth.currentUser();
      const location = user ? `${user.city || 'your city'}, ${user.country || 'your country'}` : 'your location';
      
      const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
      const prompt = `
        You are an expert technical diagnostic assistant for the 'Reuse & Repair Hub'.
        Your goal is to help users troubleshoot and repair their broken items.
        
        User Query: "${this.query}"
        User Location: ${location}
        Response Language: ${this.language || 'English'}
        
        Please analyze the query and determine if the issue is a "Minor Home Repair" or a "Major Technical Issue".
        
        Provide your response in a structured format using HTML tags:
        
        1. <h3>Device Category</h3>: Identify if the device is Electrical, Electronics, or Mechanical.
        2. <h3>Potential Cause</h3>: Briefly explain what might be wrong.
        3. <h3>Home Correction (If Applicable)</h3>: If the issue can be safely corrected at home, provide a numbered list (<ol><li>...</li></ol>) of troubleshooting steps.
        4. <h3>Professional Service Recommendation</h3>: If the issue is a "Major Technical Issue" (e.g., involves complex circuitry, high voltage, or dangerous components):
           - Clearly state that professional help is required.
           - Mention that the user should contact a verified ${location}-based serviceman from our 'Reuse & Repair Hub' for this specific device issue.
        
        At the very end of your response, add a hidden tag: [CATEGORY: category_name]
        where category_name is the most relevant specialization from this list: 
        Washing Machine Repair, Fan Repair, AC Repair, Refrigerator Repair, Microwave Repair, TV Repair, Laptop Repair, Mobile Repair, Computer Repair, General Wiring, Inverter Repair, Solar Panel Maintenance, Plumbing, Carpentry, Home Security Systems, Structural Repair, Transmission Line Repair, Substation Maintenance, Cable Installation, Transformer Repair, Electrical Testing, Earthing Systems, High Voltage Systems, General Maintenance.
        
        Pick the most relevant one.
        
        Keep the tone professional, encouraging, and safety-first.
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
      });
      
      const text = response.text || "Sorry, I couldn't generate a response.";
      
      // Extract category
      const categoryMatch = text.match(/\[CATEGORY:\s*(.*?)\]/);
      if (categoryMatch) {
        const category = categoryMatch[1].trim();
        const recommended = this.servicemen()
          .filter(s => s.specializations.some(spec => spec.toLowerCase().includes(category.toLowerCase())))
          .sort((a, b) => (a.reports || 0) - (b.reports || 0))
          .slice(0, 3);
        
        // If no exact match, try a broader search
        if (recommended.length === 0) {
          const broadRecommended = this.servicemen()
            .filter(s => s.specializations.some(spec => {
              const words = category.toLowerCase().split(' ');
              return words.some(w => w.length > 3 && spec.toLowerCase().includes(w));
            }))
            .sort((a, b) => (a.reports || 0) - (b.reports || 0))
            .slice(0, 3);
          this.recommendedServicemen.set(broadRecommended);
        } else {
          this.recommendedServicemen.set(recommended);
        }
      }

      // Clean response text from the hidden tag
      const cleanText = text.replace(/\[CATEGORY:\s*.*?\]/, '');
      this.chatResponse.set(cleanText);
    } catch (e) {
      console.error("Gemini API Error:", e);
      const err = e as { message?: string; status?: string };
      if (err.message?.includes('API key not valid') || err.status === 'INVALID_ARGUMENT') {
        this.chatResponse.set("It looks like the Gemini API key is invalid. Please check your API key configuration in the settings.");
      } else {
        this.chatResponse.set("Sorry, I couldn't process your request right now.");
      }
    } finally {
      this.chatHistory.update(history => {
        const newHistory = [...history, {
          query: this.lastQuery(),
          response: this.chatResponse(),
          recommended: this.recommendedServicemen()
        }];
        if (this.isBrowser && this.auth.currentUser()) {
            localStorage.setItem(`chatHistory_${this.auth.currentUser()?.id}`, JSON.stringify(newHistory));
        }
        return newHistory;
      });
      this.loading.set(false);
      this.query = '';
    }
  }

  // Serviceman Methods
  async fetchServicemanData() {
    const user = this.auth.currentUser();
    if (!user) return;
    
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      
      // Fetch bookings
      const bookingsRes = await fetch(`${baseUrl}/api/bookings?userId=${user.id}&role=serviceman`);
      if (bookingsRes.ok) {
        this.bookings.set(await bookingsRes.json());
      }
      
      // Fetch conversations
      const messagesRes = await fetch(`${baseUrl}/api/messages?userId=${user.id}`);
      if (messagesRes.ok) {
        this.conversations.set(await messagesRes.json());
      }
    } catch (e) {
      console.error('Failed to fetch serviceman data', e);
    }
  }

  async updateBookingStatus(bookingId: string, status: 'pending' | 'accepted' | 'declined' | 'completed') {
    // In a real app, this would be an API call to update the booking status.
    // For now, we'll just update the local state.
    this.bookings.update(bookings => 
      bookings.map(b => b.id === bookingId ? { ...b, status } : b)
    );
  }

  openChat(userId: string) {
    this.activeChatUserId.set(userId);
    this.showChatModal.set(true);
    this.fetchActiveMessages();
    
    if (this.isBrowser) {
      document.body.style.overflow = 'hidden';
      this.chatInterval = setInterval(() => this.fetchActiveMessages(), 3000);
    }
  }

  closeChatModal() {
    this.showChatModal.set(false);
    this.activeChatUserId.set(null);
    if (this.isBrowser) {
      document.body.style.overflow = 'auto';
      if (this.chatInterval) {
        clearInterval(this.chatInterval);
      }
    }
  }

  async fetchActiveMessages() {
    const user = this.auth.currentUser();
    const otherId = this.activeChatUserId();
    if (!user || !otherId) return;
    
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/messages?userId=${user.id}&otherId=${otherId}`);
      if (res.ok) {
        this.activeMessages.set(await res.json());
      }
    } catch (e) {
      console.error('Failed to fetch messages', e);
    }
  }

  async sendChatMessage() {
    const user = this.auth.currentUser();
    const otherId = this.activeChatUserId();
    if (!user || !otherId || !this.newChatMessage.trim()) return;
    
    this.isSendingMessage.set(true);
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: this.newChatMessage,
          senderId: user.id,
          receiverId: otherId
        })
      });
      
      if (res.ok) {
        this.newChatMessage = '';
        await this.fetchActiveMessages();
        await this.fetchServicemanData(); // Update conversations list
      }
    } catch (e) {
      console.error('Failed to send message', e);
    } finally {
      this.isSendingMessage.set(false);
    }
  }

  openProfile() {
    const user = this.auth.currentUser();
    if (user) {
        this.editUser = { ...user };
        this.showProfile.set(true);
    }
  }

  async saveProfile() {
    try {
        const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
        const res = await fetch(`${baseUrl}/api/user/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.editUser)
        });
        const data = await res.json();
        if (data.user) {
            this.auth.currentUser.set(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
            this.showProfile.set(false);
        }
    } catch (e) {
        console.error('Failed to update profile', e);
    }
  }
}
