import { Component, AfterViewInit, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { animate, stagger, scroll } from "motion";
import { AuthService } from './auth.service';
import { NewsArticle } from './types';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-white text-gray-900 overflow-x-hidden font-sans">
      
      <!-- Navbar -->
      <nav class="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all duration-300" [class.shadow-sm]="scrolled">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-20">
            <div class="flex items-center space-x-2">
               <div class="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">R</div>
               <span class="font-display font-bold text-xl tracking-tight text-gray-900">Reuse & Repair Hub</span>
            </div>
            
            <div class="hidden md:flex items-center space-x-8">
              <a href="#features" class="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Features</a>
              <a href="#values" class="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Values</a>
              <a href="#impact" class="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Impact</a>
              <a href="#pricing" class="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors">Pricing</a>
            </div>

            <div class="flex items-center space-x-4">
              @if (auth.currentUser()) {
                 <a routerLink="/dashboard" class="px-5 py-2.5 bg-gray-900 text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-all shadow-lg shadow-gray-900/20">
                    Dashboard
                 </a>
              } @else {
                  <a routerLink="/login" class="text-sm font-medium text-gray-900 hover:text-green-600 transition-colors">Log in</a>
                  <a routerLink="/register" class="px-5 py-2.5 bg-green-600 text-white rounded-full text-sm font-medium hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 hover:shadow-green-600/30">
                    Get Started
                  </a>
              }
            </div>
          </div>
        </div>
      </nav>

      <!-- 1. HERO SECTION -->
      <section class="hero bg-gray-900">
        <!-- Animated Background -->
        <div class="absolute inset-0 z-0 overflow-hidden">
          <!-- Tech grid -->
          <div class="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:32px_32px]"></div>
          
          <!-- Animated gradient waves -->
          <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-blob"></div>
          <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-blob animation-delay-2000"></div>
          <div class="absolute bottom-[-20%] left-[20%] w-[50%] h-[50%] bg-teal-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40 animate-blob animation-delay-4000"></div>

          <!-- Floating glowing particles -->
          <div class="absolute top-[20%] left-[15%] w-2 h-2 bg-green-400 rounded-full shadow-[0_0_15px_#4ade80] animate-float opacity-80"></div>
          <div class="absolute top-[30%] right-[20%] w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_20px_#34d399] animate-float animation-delay-2000 opacity-60"></div>
          <div class="absolute bottom-[25%] left-[25%] w-2 h-2 bg-teal-400 rounded-full shadow-[0_0_15px_#2dd4bf] animate-float animation-delay-4000 opacity-80"></div>
          <div class="absolute bottom-[35%] right-[30%] w-4 h-4 bg-green-300 rounded-full shadow-[0_0_25px_#86efac] animate-float opacity-50"></div>
          <div class="absolute top-[50%] left-[50%] w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_10px_#22c55e] animate-float animation-delay-2000 opacity-70"></div>
          <div class="absolute top-[15%] right-[40%] w-2.5 h-2.5 bg-emerald-300 rounded-full shadow-[0_0_15px_#6ee7b7] animate-float opacity-60"></div>
        </div>

        <div class="hero-content space-y-8 animate-hero relative z-10">
            <div class="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5">
              <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              <span class="text-xs font-bold text-green-400 uppercase tracking-wide">Sustainability First</span>
            </div>
            
            <h1 class="text-5xl md:text-7xl font-display font-bold leading-tight tracking-tight text-white drop-shadow-lg">
              Reuse & Repair Hub
            </h1>
            
            <p class="text-xl md:text-2xl text-gray-200 leading-relaxed max-w-2xl mx-auto drop-shadow-md">
              Find trusted repair services and give products a second life.
            </p>
            
            <div class="flex flex-wrap justify-center gap-4 pt-8">
              <a routerLink="/login" class="px-8 py-4 bg-green-600 text-white rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-900/20 hover:-translate-y-1 flex items-center">
                Find Repair Expert
                <span class="material-icons ml-2 text-sm">arrow_forward</span>
              </a>
              <a routerLink="/login" class="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/30 text-white rounded-2xl font-bold text-lg hover:bg-white/20 transition-all shadow-sm hover:shadow-md hover:-translate-y-1 flex items-center">
                <span class="material-icons mr-2 text-green-400">smart_toy</span>
                Ask AI Assistant
              </a>
            </div>
        </div>
      </section>

      <!-- 3. SCROLLING TRUST STRIP -->
      <div class="w-full bg-gray-900 py-6 overflow-hidden">
        <div class="flex whitespace-nowrap animate-marquee">
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">ECO-FRIENDLY</span>
          <span class="text-gray-600 mx-4">•</span>
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">COMMUNITY DRIVEN</span>
          <span class="text-gray-600 mx-4">•</span>
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">AI POWERED</span>
          <span class="text-gray-600 mx-4">•</span>
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">SUSTAINABLE</span>
          <span class="text-gray-600 mx-4">•</span>
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">VERIFIED EXPERTS</span>
          <span class="text-gray-600 mx-4">•</span>
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">FAST RESPONSE</span>
          <span class="text-gray-600 mx-4">•</span>
           <!-- Repeat for seamless loop -->
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">ECO-FRIENDLY</span>
          <span class="text-gray-600 mx-4">•</span>
          <span class="text-white/80 font-display font-bold text-2xl mx-8 tracking-widest">COMMUNITY DRIVEN</span>
        </div>
      </div>

      <!-- 2. FEATURE SECTIONS -->
      <section id="features" class="py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-32">
        
        <!-- Feature 1: Electronics -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center scroll-section">
            <div class="order-2 lg:order-1 relative">
                <div class="absolute inset-0 bg-green-100 rounded-3xl transform rotate-3"></div>
                <div class="relative bg-gray-50 rounded-3xl h-[400px] w-full overflow-hidden border border-gray-200 shadow-lg">
                    <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Electronics Repair" class="w-full h-full object-cover" referrerPolicy="no-referrer">
                </div>
            </div>
            <div class="order-1 lg:order-2 space-y-6">
                <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-4">
                    <span class="material-icons">build</span>
                </div>
                <h2 class="text-4xl font-display font-bold text-gray-900">Fix Electronics</h2>
                <p class="text-lg text-gray-600 leading-relaxed">
                    Effortlessly diagnose and repair appliances with AI-powered troubleshooting and expert guidance. Don't throw it away—fix it.
                </p>
                <ul class="space-y-3 pt-4">
                    <li class="flex items-center text-gray-700">
                        <span class="material-icons text-green-500 mr-2 text-sm">check_circle</span> Instant AI Diagnostics
                    </li>
                    <li class="flex items-center text-gray-700">
                        <span class="material-icons text-green-500 mr-2 text-sm">check_circle</span> Step-by-step Guides
                    </li>
                </ul>
            </div>
        </div>

        <!-- Feature 4: AI Smart Assistance -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center scroll-section">
            <div class="space-y-6">
                <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-4">
                    <span class="material-icons">psychology</span>
                </div>
                <h2 class="text-4xl font-display font-bold text-gray-900">AI Smart Assistance</h2>
                <p class="text-lg text-gray-600 leading-relaxed">
                    Get instant problem analysis and DIY steps before booking an expert. Our AI understands thousands of device models.
                </p>
            </div>
            <div class="relative">
                <div class="absolute inset-0 bg-purple-100 rounded-3xl transform -rotate-3"></div>
                <div class="relative bg-gray-50 rounded-3xl h-[400px] w-full overflow-hidden border border-gray-200 shadow-lg">
                     <img src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=2070&auto=format&fit=crop" alt="AI Robot Assistant" class="w-full h-full object-cover" referrerPolicy="no-referrer">
                </div>
            </div>
        </div>
      </section>

      <!-- 4. VALUES SECTION -->
      <section id="values" class="py-24 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16">
                <h2 class="text-4xl font-display font-bold text-gray-900">Our Core Values</h2>
                <p class="text-gray-600 mt-4 max-w-2xl mx-auto">We believe in a world where repair is accessible, affordable, and the first choice for everyone.</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <button (click)="openModal('Right to Sustainability', 'We are committed to reducing electronic waste by promoting a repair-first culture. Every device repaired is one less item in our landfills, contributing to a circular economy and a healthier planet for future generations.')" class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 group cursor-pointer text-left">
                    <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                        <span class="material-icons">eco</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">Right to Sustainability</h3>
                    <p class="text-gray-600 text-sm mb-4">Reduce waste and protect the planet through repair-first solutions.</p>
                    <span class="text-green-600 text-sm font-bold hover:underline">Learn More →</span>
                </button>
                
                <button (click)="openModal('Right to Safety', 'Your safety and data security are our top priorities. All our servicemen undergo rigorous background checks and AI-powered document verification to ensure you receive professional and trustworthy service every time.')" class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 group cursor-pointer text-left">
                    <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6 group-hover:scale-110 transition-transform">
                        <span class="material-icons">verified_user</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">Right to Safety</h3>
                    <p class="text-gray-600 text-sm mb-4">Verified servicemen with AI-based document verification.</p>
                    <span class="text-green-600 text-sm font-bold hover:underline">Learn More →</span>
                </button>
                
                <button (click)="openModal('Right to Community', 'We believe in the power of local expertise. By connecting you with skilled technicians in your neighborhood, we support local livelihoods and foster a community of mutual help and shared knowledge.')" class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 group cursor-pointer text-left">
                    <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform">
                        <span class="material-icons">groups</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">Right to Community</h3>
                    <p class="text-gray-600 text-sm mb-4">Local experts helping neighbors repair and reuse.</p>
                    <span class="text-orange-600 text-sm font-bold hover:underline">Learn More →</span>
                </button>
                
                <button (click)="openModal('Right to Transparency', 'No more guesswork. We provide clear ratings, detailed service history, and real-time repair performance data. You always know who is fixing your device and what the expected outcome will be.')" class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 group cursor-pointer text-left">
                    <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 transition-transform">
                        <span class="material-icons">analytics</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">Right to Transparency</h3>
                    <p class="text-gray-600 text-sm mb-4">Clear ratings, service history, and repair performance data.</p>
                    <span class="text-purple-600 text-sm font-bold hover:underline">Learn More →</span>
                </button>
            </div>
        </div>
      </section>

      <!-- 5. IMPACT OVERVIEW -->
      <section class="video-section scroll-section">
        <video autoplay muted loop playsinline class="background-video" poster="https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1">
          <source src="https://videos.pexels.com/video-files/3195394/3195394-hd_1920_1080_25fps.mp4" type="video/mp4">
        </video>
        <div class="absolute inset-0 bg-black/50 z-0"></div>

        <div class="hero-content space-y-6 relative z-10">
            <h2 class="text-4xl md:text-6xl font-display font-bold text-white mb-6 drop-shadow-lg">Join the Repair Revolution</h2>
            <p class="text-xl text-gray-200 max-w-2xl mx-auto mb-8 drop-shadow-md">
                Be part of a global movement to reduce waste, save money, and build a sustainable future.
            </p>
            <button class="px-8 py-3 bg-white text-gray-900 rounded-full font-bold text-lg hover:bg-gray-100 transition-transform hover:scale-105 shadow-lg">
                Get Started Today
            </button>
        </div>
      </section>

      <!-- 5. IMPACT OVERVIEW -->
      <section id="impact" class="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="bg-gray-900 rounded-[3rem] p-12 lg:p-20 text-white overflow-hidden relative">
            <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-green-500/20 rounded-full blur-[100px]"></div>
            
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-16">
                <div>
                    <h2 class="text-4xl font-display font-bold mb-8">Community Impact Overview</h2>
                    <div class="grid grid-cols-2 gap-8 mb-12">
                        <div>
                            <p class="text-4xl font-bold text-green-400 mb-1">12,450</p>
                            <p class="text-gray-400 text-sm">Total Repairs Completed</p>
                        </div>
                        <div>
                            <p class="text-4xl font-bold text-green-400 mb-1">8,200kg</p>
                            <p class="text-gray-400 text-sm">Items Saved from Landfill</p>
                        </div>
                        <div>
                            <p class="text-4xl font-bold text-orange-400 mb-1">450+</p>
                            <p class="text-gray-400 text-sm">Active Experts</p>
                        </div>
                        <div>
                            <p class="text-4xl font-bold text-purple-400 mb-1">50k+</p>
                            <p class="text-gray-400 text-sm">AI Troubleshooting Sessions</p>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/10">
                    <h3 class="font-bold text-lg mb-6">Top Service Categories</h3>
                    <div class="space-y-4">
                        <div class="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                            <div class="flex items-center space-x-3">
                                <span class="text-gray-400 font-mono">01</span>
                                <span>Electronics</span>
                            </div>
                            <span class="text-green-400 font-bold">35%</span>
                        </div>
                        <div class="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                            <div class="flex items-center space-x-3">
                                <span class="text-gray-400 font-mono">02</span>
                                <span>Home Appliances</span>
                            </div>
                            <span class="text-green-400 font-bold">25%</span>
                        </div>
                        <div class="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                            <div class="flex items-center space-x-3">
                                <span class="text-gray-400 font-mono">03</span>
                                <span>Mobile Devices</span>
                            </div>
                            <span class="text-green-400 font-bold">20%</span>
                        </div>
                        <div class="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                            <div class="flex items-center space-x-3">
                                <span class="text-gray-400 font-mono">04</span>
                                <span>Laptops & PCs</span>
                            </div>
                            <span class="text-green-400 font-bold">15%</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      <!-- 6. SERVICE FEES -->
      <section id="pricing" class="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center mb-16">
            <h2 class="text-4xl font-display font-bold text-gray-900">Transparent Pricing</h2>
            <p class="text-gray-600 mt-4">No hidden fees. Pay only for the service you get.</p>
            
            <!-- Urgent Toggle -->
            <div class="mt-8 flex items-center justify-center gap-4">
                <span [class.text-green-600]="!isUrgent()" class="text-sm font-bold">Standard</span>
                <button (click)="isUrgent.set(!isUrgent())" class="w-14 h-7 bg-gray-200 rounded-full relative transition-colors" [class.bg-red-500]="isUrgent()">
                    <div class="absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform" [class.translate-x-7]="isUrgent()"></div>
                </button>
                <span [class.text-red-600]="isUrgent()" class="text-sm font-bold">Urgent (+ ₹150)</span>
            </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <button (click)="openModal('Basic Repairs', 'Our basic repair package covers minor issues that can be resolved quickly. Perfect for loose connections, simple parts replacement, or general maintenance checks.')" class="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl transition-all cursor-pointer group text-left">
                <h3 class="text-xl font-bold text-gray-900 mb-2">Basic Repairs</h3>
                <p class="text-4xl font-bold text-gray-900 mb-6">₹{{ 60 + (isUrgent() ? 40 : 0) }}<span class="text-base text-gray-500 font-normal">/visit</span></p>
                <ul class="space-y-3 mb-8 text-gray-600 text-sm">
                    <li class="flex items-center"><span class="material-icons text-green-500 text-sm mr-2">check</span> Diagnostic Visit</li>
                    <li class="flex items-center"><span class="material-icons text-green-500 text-sm mr-2">check</span> Minor Fixes (<30 mins)</li>
                    <li class="flex items-center"><span class="material-icons text-green-500 text-sm mr-2">check</span> 30-Day Warranty</li>
                </ul>
                <div class="w-full py-3 bg-gray-50 text-gray-900 font-bold rounded-xl group-hover:bg-gray-900 group-hover:text-white transition-colors text-center">Choose Basic</div>
            </button>
            
            <button (click)="openModal('Premium Repairs', 'Our most popular choice. Covers complex repairs requiring specialized tools and more time. Includes deep cleaning and performance optimization of your device.')" class="bg-gray-900 p-8 rounded-3xl border border-gray-900 shadow-xl transform md:-translate-y-4 relative cursor-pointer group text-left">
                <div class="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">Most Popular</div>
                <h3 class="text-xl font-bold text-white mb-2">Premium Repairs</h3>
                <p class="text-4xl font-bold text-white mb-6">₹{{ 250 + (isUrgent() ? 80 : 0) }}<span class="text-base text-gray-400 font-normal">/visit</span></p>
                <ul class="space-y-3 mb-8 text-gray-300 text-sm">
                    <li class="flex items-center"><span class="material-icons text-green-400 text-sm mr-2">check</span> Advanced Diagnostics</li>
                    <li class="flex items-center"><span class="material-icons text-green-400 text-sm mr-2">check</span> Major Fixes (1-2 hours)</li>
                    <li class="flex items-center"><span class="material-icons text-green-400 text-sm mr-2">check</span> 90-Day Warranty</li>
                    <li class="flex items-center"><span class="material-icons text-green-400 text-sm mr-2">check</span> Priority Support</li>
                </ul>
                <div class="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/30 text-center">Choose Premium</div>
            </button>
            
            <button (click)="openModal('Emergency', 'For critical failures that need immediate attention. We guarantee a technician will be at your doorstep within 4 hours, regardless of the time or day.')" class="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl transition-all cursor-pointer group text-left">
                <h3 class="text-xl font-bold text-gray-900 mb-2">Emergency</h3>
                <p class="text-4xl font-bold text-gray-900 mb-6">₹{{ 150 + (isUrgent() ? 150 : 0) }}<span class="text-base text-gray-500 font-normal">/visit</span></p>
                <ul class="space-y-3 mb-8 text-gray-600 text-sm">
                    <li class="flex items-center"><span class="material-icons text-green-500 text-sm mr-2">check</span> Immediate Response</li>
                    <li class="flex items-center"><span class="material-icons text-green-500 text-sm mr-2">check</span> Weekend/Holiday Service</li>
                    <li class="flex items-center"><span class="material-icons text-green-500 text-sm mr-2">check</span> 90-Day Warranty</li>
                </ul>
                <div class="w-full py-3 bg-gray-50 text-gray-900 font-bold rounded-xl group-hover:bg-gray-900 group-hover:text-white transition-colors text-center">Choose Emergency</div>
            </button>
        </div>
      </section>

      <!-- 7. TESTIMONIALS -->
      <section class="py-24 bg-gray-50">
         <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="text-4xl font-display font-bold text-gray-900 mb-12 text-center">Trusted by Thousands</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="flex items-center mb-4">
                        <div class="text-yellow-400 flex"><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span></div>
                    </div>
                    <p class="text-gray-600 mb-6">"Saved my vintage amplifier from the trash! The expert knew exactly what to do. Highly recommended."</p>
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-gray-200 rounded-full mr-3"></div>
                        <div>
                            <p class="font-bold text-gray-900 text-sm">Alex M.</p>
                            <p class="text-xs text-gray-500">San Francisco, CA</p>
                        </div>
                    </div>
                </div>
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="text-yellow-400 flex mb-4"><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star_half</span></div>
                    <p class="text-gray-600 mb-6">"The AI diagnosis was surprisingly accurate. It helped me explain the issue to the technician clearly."</p>
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-gray-200 rounded-full mr-3"></div>
                        <div>
                            <p class="font-bold text-gray-900 text-sm">Sarah L.</p>
                            <p class="text-xs text-gray-500">Austin, TX</p>
                        </div>
                    </div>
                </div>
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="text-yellow-400 flex mb-4"><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span><span class="material-icons">star</span></div>
                    <p class="text-gray-600 mb-6">"Great community initiative. I love that I can find local experts to fix my gadgets instead of buying new."</p>
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-gray-200 rounded-full mr-3"></div>
                        <div>
                            <p class="font-bold text-gray-900 text-sm">James P.</p>
                            <p class="text-xs text-gray-500">Seattle, WA</p>
                        </div>
                    </div>
                </div>
            </div>
         </div>
      </section>

      <!-- 8. LATEST NEWS -->
      <section class="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="flex justify-between items-end mb-12">
            <div>
                <h2 class="text-4xl font-display font-bold text-gray-900">Reuse & Repair News</h2>
                <p class="text-gray-500 mt-2">Stay updated with the latest in sustainability and circular economy.</p>
            </div>
            <button (click)="viewAllNews()" class="px-6 py-2.5 bg-green-50 text-green-700 rounded-full font-bold hover:bg-green-100 transition-colors flex items-center gap-2">
                View All News
                <span class="material-icons text-sm">arrow_forward</span>
            </button>
        </div>
        
        @if (loadingNews()) {
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                @for (i of [1,2,3]; track i) {
                    <div class="animate-pulse">
                        <div class="h-48 bg-gray-200 rounded-2xl mb-4"></div>
                        <div class="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
                        <div class="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                        <div class="h-4 bg-gray-200 rounded w-full mb-2"></div>
                        <div class="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                }
            </div>
        } @else if (news().length === 0) {
            <div class="text-center py-12 bg-gray-50 rounded-3xl border border-gray-100">
                <span class="material-icons text-4xl text-gray-400 mb-3">article</span>
                <h3 class="text-lg font-bold text-gray-900">No news available</h3>
                <p class="text-gray-500">Check back later for updates on reuse and repair.</p>
            </div>
        } @else {
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                @for (article of news(); track article.id) {
                    <a [href]="article.url" target="_blank" rel="noopener noreferrer" class="group flex flex-col bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                        <div class="h-48 bg-gray-100 relative overflow-hidden">
                            <img [src]="article.imageUrl" [alt]="article.title" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='https://picsum.photos/seed/repair/800/400'">
                            <div class="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm text-xs font-bold text-green-700 rounded-full uppercase tracking-wider">
                                {{ article.category }}
                            </div>
                        </div>
                        <div class="p-6 flex flex-col flex-1">
                            <div class="flex items-center text-xs text-gray-500 mb-3 gap-2">
                                <span class="font-medium text-gray-900">{{ article.source }}</span>
                                <span>•</span>
                                <span>{{ article.publishedAt | date:'mediumDate' }}</span>
                            </div>
                            <h3 class="text-xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors line-clamp-2">{{ article.title }}</h3>
                            <p class="text-gray-600 text-sm line-clamp-3 mb-6 flex-1">{{ article.summary }}</p>
                            <div class="mt-auto flex items-center text-green-600 font-bold text-sm group-hover:gap-2 transition-all">
                                Read More <span class="material-icons text-sm ml-1">arrow_forward</span>
                            </div>
                        </div>
                    </a>
                }
            </div>
            
            <div class="mt-12 text-center md:hidden">
                <button (click)="viewAllNews()" class="w-full px-6 py-3 bg-green-50 text-green-700 rounded-xl font-bold hover:bg-green-100 transition-colors flex items-center justify-center gap-2">
                    View All News
                    <span class="material-icons text-sm">arrow_forward</span>
                </button>
            </div>
        }
      </section>

      <!-- Modal UI -->
      @if (showModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div class="bg-white rounded-[2rem] max-w-2xl w-full p-8 lg:p-12 relative shadow-2xl animate-slide-up">
                <button (click)="closeModal()" class="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <span class="material-icons">close</span>
                </button>
                <h3 class="text-3xl font-display font-bold text-gray-900 mb-6">{{ modalTitle() }}</h3>
                <div class="prose prose-green max-w-none">
                    <p class="text-gray-600 leading-relaxed text-lg">{{ modalContent() }}</p>
                </div>
                <div class="mt-10">
                    <button (click)="closeModal()" class="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all">Got it</button>
                </div>
            </div>
        </div>
      }

      <!-- 9. ACCESS ANYTIME -->
      <section class="py-24 bg-gray-900 text-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="bg-gradient-to-r from-green-900 to-green-900 rounded-[3rem] p-12 lg:p-24 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px]"></div>
                
                <div class="relative z-10 max-w-2xl">
                    <h2 class="text-4xl lg:text-5xl font-display font-bold mb-6">Access Reuse & Repair Hub Anywhere</h2>
                    <p class="text-xl text-gray-300 mb-8">Download our app to book experts, track repairs, and chat with AI on the go.</p>
                    
                    <div class="flex flex-wrap gap-4">
                        <button class="px-6 py-3 bg-white text-gray-900 rounded-xl font-bold flex items-center hover:bg-gray-100 transition-colors">
                            <span class="material-icons mr-2">apple</span> App Store
                        </button>
                        <button class="px-6 py-3 bg-transparent border border-white/30 text-white rounded-xl font-bold flex items-center hover:bg-white/10 transition-colors">
                            <span class="material-icons mr-2">android</span> Google Play
                        </button>
                    </div>
                    
                    <div class="mt-8 flex items-center space-x-4">
                        <div class="flex text-yellow-400">
                            <span class="material-icons">star</span>
                            <span class="material-icons">star</span>
                            <span class="material-icons">star</span>
                            <span class="material-icons">star</span>
                            <span class="material-icons">star</span>
                        </div>
                        <p class="text-sm text-gray-400">4.9/5 Rating on App Stores</p>
                    </div>
                </div>
            </div>
        </div>
      </section>

      <!-- 10. FOOTER -->
      <footer class="bg-white pt-24 pb-12 border-t border-gray-100">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
                <div class="col-span-2 md:col-span-1">
                    <div class="flex items-center space-x-2 mb-6">
                        <div class="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">R</div>
                        <span class="font-display font-bold text-xl tracking-tight text-gray-900">Reuse & Repair Hub</span>
                    </div>
                    <p class="text-gray-500 text-sm leading-relaxed">
                        Building a sustainable future through community-driven repair and reuse.
                    </p>
                </div>
                
                <div>
                    <h4 class="font-bold text-gray-900 mb-6">Products</h4>
                    <ul class="space-y-4 text-sm text-gray-600">
                        <li><a href="#" class="hover:text-green-600">AI Assistant</a></li>
                        <li><a href="#" class="hover:text-green-600">Find Expert</a></li>
                        <li><a href="#" class="hover:text-green-600">Dashboard</a></li>
                    </ul>
                </div>
                
                <div>
                    <h4 class="font-bold text-gray-900 mb-6">Company</h4>
                    <ul class="space-y-4 text-sm text-gray-600">
                        <li><a href="#" class="hover:text-green-600">About</a></li>
                        <li><a href="#" class="hover:text-green-600">Contact</a></li>
                        <li><a href="#" class="hover:text-green-600">Careers</a></li>
                    </ul>
                </div>
                
                <div>
                    <h4 class="font-bold text-gray-900 mb-6">Resources</h4>
                    <ul class="space-y-4 text-sm text-gray-600">
                        <li><a href="#" class="hover:text-green-600">Repair Guides</a></li>
                        <li><a href="#" class="hover:text-green-600">Community</a></li>
                        <li><a href="#" class="hover:text-green-600">FAQs</a></li>
                    </ul>
                </div>
            </div>
            
            <div class="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center">
                <p class="text-sm text-gray-400">© 2024 Reuse & Repair Hub. All rights reserved.</p>
                <div class="flex space-x-6 mt-4 md:mt-0">
                    <a href="#" class="text-gray-400 hover:text-gray-600"><span class="material-icons">facebook</span></a>
                    <a href="#" class="text-gray-400 hover:text-gray-600"><span class="material-icons">thumb_up</span></a> <!-- Twitter icon replacement -->
                    <a href="#" class="text-gray-400 hover:text-gray-600"><span class="material-icons">camera_alt</span></a> <!-- Instagram icon replacement -->
                </div>
            </div>
        </div>
      </footer>
    </div>
  `
})
export class HomeComponent implements OnInit, AfterViewInit {
  auth = inject(AuthService);
  scrolled = false;
  isUrgent = signal(false);
  showModal = signal(false);
  modalTitle = signal('');
  modalContent = signal('');
  news = signal<NewsArticle[]>([]);
  loadingNews = signal(true);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private http = inject(HttpClient);
  private isBrowser: boolean;

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    // Redirect if already logged in
    if (this.isBrowser && this.auth.currentUser()) {
        this.router.navigate(['/dashboard']);
    }
    if (this.isBrowser) {
      this.fetchNews();
    } else {
      this.loadingNews.set(false);
    }
  }

  fetchNews() {
    this.loadingNews.set(true);
    this.http.get<{articles: NewsArticle[]}>('/api/news?limit=3').subscribe({
      next: (res) => {
        this.news.set(res.articles);
        this.loadingNews.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch news', err);
        this.loadingNews.set(false);
      }
    });
  }

  viewAllNews() {
    if (this.auth.currentUser()) {
      this.router.navigate(['/news']);
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/news', message: 'Login to explore all reuse and repair news and updates.' } });
    }
  }

  openModal(title: string, content: string) {
    this.modalTitle.set(title);
    this.modalContent.set(content);
    this.showModal.set(true);
    if (this.isBrowser) {
        document.body.style.overflow = 'hidden';
    }
  }

  closeModal() {
    this.showModal.set(false);
    if (this.isBrowser) {
        document.body.style.overflow = 'auto';
    }
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
        this.initAnimations();
        window.addEventListener('scroll', () => {
            this.scrolled = window.scrollY > 50;
        });
    }
  }

  initAnimations() {
    // Hero Animation
    animate(
      ".animate-hero",
      { opacity: [0, 1], y: [30, 0] },
      { delay: stagger(0.1), duration: 0.8, ease: "easeOut" }
    );

    // Scroll Animations for Sections
    const sections = document.querySelectorAll(".scroll-section");
    sections.forEach((section) => {
        scroll(
            animate(section, { opacity: [0, 1], y: [50, 0] }, { duration: 0.8 }),
            { target: section, offset: ["start end", "end end"] }
        );
    });
    
    // Marquee Animation (CSS handled, but we can enhance if needed)
  }
}
