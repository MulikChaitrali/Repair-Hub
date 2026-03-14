import { Component, OnInit, ElementRef, ViewChild, PLATFORM_ID, inject, signal, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { DashboardStats, Serviceman, User } from './types';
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
                @if (showProfile()) {
                    <button (click)="showProfile.set(false)" class="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <span class="material-icons text-gray-600">arrow_back</span>
                    </button>
                }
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
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow animate-fade-in-up" style="animation-delay: 0ms">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Repairs Completed</h3>
                    <div class="p-2 bg-blue-50 rounded-lg text-blue-600">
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
                <div class="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 rounded-[3rem] text-white shadow-2xl shadow-blue-600/20 relative overflow-hidden animate-fade-in">
                    <div class="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div class="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full -ml-32 -mb-32 blur-3xl"></div>
                    
                    <div class="relative z-10 max-w-2xl">
                        <h1 class="text-4xl md:text-5xl font-bold mb-4 leading-tight">Welcome back, {{ auth.currentUser()?.name }}!</h1>
                        <p class="text-blue-100 text-lg mb-8 opacity-90">Need help with a repair? Our AI assistant can diagnose your issue in seconds, or you can find a verified expert nearby.</p>
                        
                        <div class="flex flex-wrap gap-4">
                            <button (click)="toggleAIDiagnosis()" class="px-8 py-4 bg-white text-blue-600 rounded-2xl font-bold hover:bg-blue-50 transition-all shadow-xl flex items-center gap-2 group">
                                <span class="material-icons group-hover:rotate-12 transition-transform">psychology</span>
                                Start AI Diagnosis
                            </button>
                            <div class="flex-1 hidden md:block"></div>
                            <div class="relative w-full md:w-72">
                                <span class="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-blue-300">search</span>
                                <input 
                                    [(ngModel)]="cityFilter"
                                    type="text" 
                                    placeholder="Search experts or city..." 
                                    class="w-full bg-white/10 border border-white/20 rounded-2xl pl-12 pr-4 py-4 text-sm text-white placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all backdrop-blur-md"
                                >
                            </div>
                        </div>
                    </div>
                </div>

                <!-- AI Diagnosis Section (Conditional) -->
                @if (showAIDiagnosis()) {
                    <div class="bg-white p-8 rounded-3xl shadow-xl border border-blue-100 animate-fade-in-up">
                        <div class="flex items-center justify-between mb-8">
                            <div class="flex items-center space-x-4">
                                <div class="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                                    <span class="material-icons text-blue-600">psychology</span>
                                </div>
                                <div>
                                    <h3 class="text-xl font-bold text-gray-900">AI Repair Assistant</h3>
                                    <p class="text-sm text-gray-500">Describe your issue for instant troubleshooting</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="text-xs text-gray-400 font-medium">Response Language:</span>
                                <select [(ngModel)]="language" class="bg-gray-50 text-gray-700 text-xs border border-gray-200 rounded-lg focus:ring-blue-500 py-1.5 px-3 cursor-pointer hover:bg-gray-100 transition-colors">
                                    <option value="English">English</option>
                                    <option value="Hindi">Hindi</option>
                                    <option value="Marathi">Marathi</option>
                                </select>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div class="space-y-4">
                                <div class="bg-gray-50 p-6 rounded-2xl border border-gray-100 h-full flex flex-col">
                                    <div class="flex-1 overflow-y-auto space-y-4 mb-4 custom-scrollbar min-h-[200px] max-h-[400px]">
                                        @if (chatResponse()) {
                                            <div class="flex flex-col space-y-4">
                                                <div class="self-end bg-blue-600 text-white p-4 rounded-2xl rounded-tr-none text-sm shadow-md max-w-[85%]">
                                                    <p class="font-bold text-[10px] uppercase tracking-wider mb-1 opacity-70">Your Issue:</p>
                                                    {{ lastQuery() }}
                                                </div>
                                                <div class="self-start bg-white text-gray-800 p-4 rounded-2xl rounded-tl-none text-sm border border-gray-200 shadow-sm max-w-[85%]">
                                                    <p class="font-bold text-[10px] uppercase tracking-wider mb-1 text-blue-600">AI Diagnosis:</p>
                                                    <div class="prose prose-sm max-w-none" [innerHTML]="chatResponse()"></div>
                                                </div>
                                            </div>
                                        } @else {
                                            <div class="text-center py-12 text-gray-400">
                                                <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                                    <span class="material-icons text-3xl opacity-20">chat_bubble_outline</span>
                                                </div>
                                                <p class="text-sm">Describe what's wrong with your product.</p>
                                                <p class="text-xs mt-1">E.g. "My laptop screen is flickering" or "Washing machine making noise"</p>
                                            </div>
                                        }
                                    </div>

                                    <div class="relative">
                                        <textarea 
                                            [(ngModel)]="query"
                                            (keyup.enter)="$event.preventDefault(); askAI()"
                                            placeholder="Describe your problem here..." 
                                            class="w-full bg-white border border-gray-200 rounded-xl px-4 py-4 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none h-24"
                                        ></textarea>
                                        <button (click)="askAI()" [disabled]="loading() || !query.trim()" class="absolute right-3 bottom-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 shadow-md font-bold text-xs flex items-center gap-2">
                                            @if (loading()) {
                                                <div class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Analyzing...
                                            } @else {
                                                <span class="material-icons text-sm">send</span>
                                                Get Diagnosis
                                            }
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div class="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex flex-col justify-center">
                                <h4 class="font-bold text-blue-900 mb-4 flex items-center gap-2">
                                    <span class="material-icons text-blue-600">info</span>
                                    How it works
                                </h4>
                                <ul class="space-y-4">
                                    <li class="flex gap-3">
                                        <div class="w-6 h-6 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">1</div>
                                        <p class="text-sm text-blue-800">Describe the symptoms of your broken device.</p>
                                    </li>
                                    <li class="flex gap-3">
                                        <div class="w-6 h-6 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">2</div>
                                        <p class="text-sm text-blue-800">Our AI analyzes the problem and suggests troubleshooting steps.</p>
                                    </li>
                                    <li class="flex gap-3">
                                        <div class="w-6 h-6 rounded-full bg-blue-200 text-blue-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">3</div>
                                        <p class="text-sm text-blue-800">If a repair is needed, we'll help you find the right expert nearby.</p>
                                    </li>
                                </ul>
                                <div class="mt-8 p-4 bg-white rounded-xl border border-blue-100">
                                    <p class="text-xs text-gray-500 italic">"AI can help identify common issues, but always consult a professional for complex electrical or mechanical repairs."</p>
                                </div>
                            </div>
                        </div>
                    </div>
                }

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
                            <div class="group bg-gray-50 hover:bg-white border border-gray-100 hover:border-blue-200 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up" [style.animation-delay]="(i * 30) + 'ms'">
                                <div class="flex items-start justify-between mb-4">
                                    <div class="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-xl font-bold text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                                        {{ serviceman.name.charAt(0) }}
                                    </div>
                                    <div class="flex items-center bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-sm">
                                        <span class="material-icons text-yellow-500 text-sm mr-1">star</span>
                                        <span class="text-sm font-bold text-gray-700">{{ serviceman.rating | number:'1.1-1' }}</span>
                                    </div>
                                </div>
                                
                                <h3 class="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{{ serviceman.name }}</h3>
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
                                    <a [routerLink]="['/profile', serviceman.id]" class="flex-1 text-center bg-white border border-gray-200 hover:border-blue-600 hover:text-blue-600 text-gray-700 py-2.5 rounded-xl text-sm font-bold transition-all">
                                        View Profile
                                    </a>
                                    <button class="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">
                                        <span class="material-icons text-sm">chat</span>
                                    </button>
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
                <div class="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up" style="animation-delay: 100ms">
                    <h3 class="font-bold text-gray-900 mb-6 text-lg">Recent Job Requests</h3>
                    <div class="space-y-4">
                        <!-- Mock Job Item -->
                        <div class="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between animate-fade-in-up" style="animation-delay: 200ms">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                    <span class="material-icons">washing_machine</span>
                                </div>
                                <div>
                                    <h4 class="font-bold text-gray-900">Washing Machine Repair</h4>
                                    <p class="text-xs text-gray-500">Customer: Sarah J. • 2km away</p>
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <button class="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-white">Decline</button>
                                <button class="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 shadow-sm">Accept</button>
                            </div>
                        </div>
                         <div class="p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between animate-fade-in-up" style="animation-delay: 300ms">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
                                    <span class="material-icons">power</span>
                                </div>
                                <div>
                                    <h4 class="font-bold text-gray-900">Switchboard Replacement</h4>
                                    <p class="text-xs text-gray-500">Customer: Mike T. • 5km away</p>
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <button class="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-white">Decline</button>
                                <button class="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 shadow-sm">Accept</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            }
        }
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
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
  chatResponse = signal('');
  lastQuery = signal('');
  servicemen = signal<Serviceman[]>([]);
  cityFilter = signal('');
  showProfile = signal(false);
  showAIDiagnosis = signal(false);
  editUser: Partial<User> = {};

  filteredServicemen = computed(() => {
    const filter = this.cityFilter().toLowerCase();
    if (!filter) return this.servicemen();
    return this.servicemen().filter(s => 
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
    if (this.auth.currentUser()?.role === 'admin') {
        await this.fetchStats();
        if (this.isBrowser) {
            // Small delay to ensure canvas is in DOM
            setTimeout(() => this.initCharts(), 100);
        }
    } else if (this.auth.currentUser()?.role === 'customer') {
        await this.fetchServicemen();
        this.chatResponse.set(`
            <div class="space-y-2">
                <p>Hello! I'm your <strong>AI Repair Assistant</strong>. How can I help you today?</p>
                <p class="text-xs text-gray-500">You can ask me things like:</p>
                <ul class="list-disc list-inside text-xs text-gray-500 ml-2">
                    <li>"My refrigerator is not cooling"</li>
                    <li>"How to fix a leaky faucet?"</li>
                    <li>"My smartphone screen is black"</li>
                </ul>
            </div>
        `);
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
          backgroundColor: ['#2563EB', '#16A34A', '#F59E0B', '#DC2626'],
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
          backgroundColor: '#2563EB',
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

  async askAI() {
    if (!this.query.trim()) return;
    
    this.loading.set(true);
    this.lastQuery.set(this.query);
    this.chatResponse.set(''); 

    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/customer/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: this.query, language: this.language })
      });
      const data = await res.json();
      this.chatResponse.set(data.answer);
    } catch {
      this.chatResponse.set("Sorry, I couldn't process your request right now.");
    } finally {
      this.loading.set(false);
      this.query = '';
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
