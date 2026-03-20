import { Component, inject, signal, OnInit, PLATFORM_ID, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Serviceman, Message } from './types';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-serviceman-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <!-- Back Button -->
      <div class="max-w-5xl mx-auto mb-6">
        <button (click)="goBack()" class="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors font-medium">
          <span class="material-icons">arrow_back</span>
          Back
        </button>
      </div>

      @if (serviceman()) {
        <div class="max-w-5xl mx-auto">
          <!-- Profile Header -->
          <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div class="h-32 bg-gradient-to-r from-green-600 to-green-600 relative">
                <div class="absolute bottom-[-40px] left-8 w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
                    <div class="w-full h-full rounded-xl bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-600">
                        {{ serviceman()!.name.charAt(0) }}
                    </div>
                </div>
            </div>
            <div class="pt-12 pb-8 px-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <h1 class="text-3xl font-display font-bold text-gray-900">{{ serviceman()!.name }}</h1>
                        <span class="material-icons text-green-500 text-xl" title="Verified Expert">verified</span>
                    </div>
                    <p class="text-gray-500 flex items-center gap-1">
                        <span class="material-icons text-sm">location_on</span>
                        {{ serviceman()!.address }}
                    </p>
                </div>
                <div class="flex gap-3">
                    <button (click)="openMessageModal()" class="px-6 py-2.5 rounded-xl border-2 border-green-600 text-green-600 font-bold hover:bg-green-50 transition-colors">Message</button>
                    <button (click)="openBookingModal()" class="px-6 py-2.5 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20">Book Now</button>
                </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left Column: Stats & Info -->
            <div class="space-y-6">
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 class="font-bold text-gray-900 mb-4">Performance</h3>
                    <div class="flex items-center gap-4 mb-6">
                        <div class="text-4xl font-bold text-gray-900">{{ serviceman()!.rating | number:'1.1-1' }}</div>
                        <div class="flex flex-col">
                            <div class="flex text-yellow-400 text-sm">
                                <span class="material-icons text-lg">star</span>
                                <span class="material-icons text-lg">star</span>
                                <span class="material-icons text-lg">star</span>
                                <span class="material-icons text-lg">star</span>
                                <span class="material-icons text-lg">star_half</span>
                            </div>
                            <span class="text-sm text-gray-500">{{ serviceman()!.reviews }} reviews</span>
                        </div>
                    </div>
                    <div class="space-y-3">
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">Response Time</span>
                            <span class="font-medium text-gray-900">~1 hr</span>
                        </div>
                        <div class="flex justify-between text-sm">
                            <span class="text-gray-500">Jobs Completed</span>
                            <span class="font-medium text-gray-900">142</span>
                        </div>
                    </div>
                </div>

                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 class="font-bold text-gray-900 mb-4">Specializations</h3>
                    <div class="flex flex-wrap gap-2">
                        @for (spec of serviceman()!.specializations; track spec) {
                            <span class="px-3 py-1 rounded-lg bg-green-50 text-green-700 text-sm font-medium border border-green-100">{{ spec }}</span>
                        }
                    </div>
                </div>
            </div>

            <!-- Right Column: Tabs & Content -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Tabs -->
                <div class="bg-white p-2 rounded-xl shadow-sm border border-gray-100 flex gap-2 overflow-x-auto">
                    <button (click)="activeTab.set('services')" [class.bg-gray-100]="activeTab() === 'services'" [class.text-gray-900]="activeTab() === 'services'" class="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors whitespace-nowrap">Services</button>
                    <button (click)="activeTab.set('schedule')" [class.bg-gray-100]="activeTab() === 'schedule'" [class.text-gray-900]="activeTab() === 'schedule'" class="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors whitespace-nowrap">Availability</button>
                    <button (click)="activeTab.set('reviews')" [class.bg-gray-100]="activeTab() === 'reviews'" [class.text-gray-900]="activeTab() === 'reviews'" class="px-4 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors whitespace-nowrap">Reviews</button>
                </div>

                <!-- Tab Content -->
                <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 min-h-[300px]">
                    @if (activeTab() === 'services') {
                        <h3 class="font-bold text-gray-900 mb-4">Offered Services</h3>
                        <ul class="space-y-4">
                            <li class="flex items-start gap-3 pb-4 border-b border-gray-50 last:border-0">
                                <div class="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                    <span class="material-icons">build</span>
                                </div>
                                <div>
                                    <h4 class="font-medium text-gray-900">General Repair</h4>
                                    <p class="text-sm text-gray-500">Diagnosis and fix for common appliance issues.</p>
                                    <p class="text-sm font-bold text-gray-900 mt-1">₹250 - ₹500</p>
                                </div>
                            </li>
                             <li class="flex items-start gap-3 pb-4 border-b border-gray-50 last:border-0">
                                <div class="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                    <span class="material-icons">settings_suggest</span>
                                </div>
                                <div>
                                    <h4 class="font-medium text-gray-900">Maintenance Check</h4>
                                    <p class="text-sm text-gray-500">Preventative maintenance to extend device life.</p>
                                    <p class="text-sm font-bold text-gray-900 mt-1">₹150</p>
                                </div>
                            </li>
                        </ul>
                    } @else if (activeTab() === 'schedule') {
                        <h3 class="font-bold text-gray-900 mb-4">Weekly Schedule</h3>
                        <div class="grid grid-cols-7 gap-2 text-center">
                            @for (day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; track day) {
                                <div class="p-2 rounded-lg border border-gray-100">
                                    <div class="text-xs text-gray-500 mb-1">{{ day }}</div>
                                    <div class="text-xs font-bold text-green-600 bg-green-50 rounded py-1">9-5</div>
                                </div>
                            }
                        </div>
                    } @else if (activeTab() === 'reviews') {
                        <h3 class="font-bold text-gray-900 mb-4">Customer Reviews</h3>
                        <div class="space-y-6">
                            <div class="pb-6 border-b border-gray-50 last:border-0">
                                <div class="flex items-center justify-between mb-2">
                                    <div class="flex items-center gap-2">
                                        <div class="w-8 h-8 rounded-full bg-gray-200"></div>
                                        <span class="font-medium text-gray-900">Alice M.</span>
                                    </div>
                                    <span class="text-xs text-gray-400">2 days ago</span>
                                </div>
                                <div class="flex text-yellow-400 text-xs mb-2">
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                </div>
                                <p class="text-sm text-gray-600">Excellent service! Fixed my washing machine in under an hour. Very professional.</p>
                            </div>
                             <div class="pb-6 border-b border-gray-50 last:border-0">
                                <div class="flex items-center justify-between mb-2">
                                    <div class="flex items-center gap-2">
                                        <div class="w-8 h-8 rounded-full bg-gray-200"></div>
                                        <span class="font-medium text-gray-900">Bob R.</span>
                                    </div>
                                    <span class="text-xs text-gray-400">1 week ago</span>
                                </div>
                                <div class="flex text-yellow-400 text-xs mb-2">
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star</span>
                                    <span class="material-icons text-sm">star_border</span>
                                </div>
                                <p class="text-sm text-gray-600">Good work, but arrived a bit late. The repair itself was solid though.</p>
                            </div>
                        </div>
                    }
                </div>
            </div>
          </div>
        </div>
      } @else {
        <div class="flex justify-center items-center h-64">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      }

      <!-- Booking Modal -->
      @if (showBookingModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div class="bg-white rounded-[2rem] max-w-2xl w-full p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
                <button (click)="closeBookingModal()" class="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <span class="material-icons">close</span>
                </button>
                <h3 class="text-2xl font-display font-bold text-gray-900 mb-6">Book {{ serviceman()?.name }}</h3>
                
                @if (bookingSuccess()) {
                    <div class="bg-green-50 text-green-800 p-6 rounded-xl border border-green-200 text-center">
                        <span class="material-icons text-green-500 text-4xl mb-2">check_circle</span>
                        <h4 class="text-xl font-bold mb-2">Booking Confirmed!</h4>
                        <p>Your request has been sent to the serviceman. They will contact you shortly.</p>
                        <button (click)="closeBookingModal()" class="mt-6 px-6 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors">Close</button>
                    </div>
                } @else {
                    <form [formGroup]="bookingForm" (ngSubmit)="submitBooking()" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label for="customerName" class="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                                <input id="customerName" type="text" formControlName="customerName" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                            </div>
                            <div>
                                <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <input id="phone" type="tel" formControlName="phone" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                            </div>
                        </div>
                        <div>
                            <label for="address" class="block text-sm font-medium text-gray-700 mb-1">Address / Location</label>
                            <input id="address" type="text" formControlName="address" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                        </div>
                        <div>
                            <label for="serviceType" class="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
                            <select id="serviceType" formControlName="serviceType" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                                <option value="">Select a service</option>
                                @for (spec of serviceman()?.specializations; track spec) {
                                    <option [value]="spec">{{ spec }}</option>
                                }
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label for="preferredDate" class="block text-sm font-medium text-gray-700 mb-1">Preferred Date</label>
                                <input id="preferredDate" type="date" formControlName="preferredDate" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                            </div>
                            <div>
                                <label for="preferredTime" class="block text-sm font-medium text-gray-700 mb-1">Preferred Time</label>
                                <input id="preferredTime" type="time" formControlName="preferredTime" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                            </div>
                        </div>
                        <div>
                            <label for="problemDescription" class="block text-sm font-medium text-gray-700 mb-1">Problem Description</label>
                            <textarea id="problemDescription" formControlName="problemDescription" rows="3" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"></textarea>
                        </div>
                        <div class="pt-4">
                            <button type="submit" [disabled]="bookingForm.invalid || isSubmitting()" class="w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center">
                                @if (isSubmitting()) {
                                    <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    Submitting...
                                } @else {
                                    Confirm Booking
                                }
                            </button>
                        </div>
                    </form>
                }
            </div>
        </div>
      }

      <!-- Message Modal -->
      @if (showMessageModal()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div class="bg-white rounded-[2rem] max-w-lg w-full p-6 relative shadow-2xl flex flex-col h-[600px] max-h-[90vh]">
                <div class="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                            {{ serviceman()?.name?.charAt(0) }}
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900">{{ serviceman()?.name }}</h3>
                            <p class="text-xs text-green-600">Online</p>
                        </div>
                    </div>
                    <button (click)="closeMessageModal()" class="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <span class="material-icons">close</span>
                    </button>
                </div>
                
                <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 rounded-xl mb-4">
                    @if (messages().length === 0) {
                        <div class="text-center text-gray-500 text-sm mt-10">
                            No messages yet. Start the conversation!
                        </div>
                    }
                    @for (msg of messages(); track msg.id) {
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
                
                <form [formGroup]="messageForm" (ngSubmit)="sendMessage()" class="flex gap-2">
                    <input type="text" formControlName="text" placeholder="Type a message..." class="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                    <button type="submit" [disabled]="messageForm.invalid || isSending()" class="w-12 h-12 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition-colors disabled:opacity-50">
                        <span class="material-icons">send</span>
                    </button>
                </form>
            </div>
        </div>
      }
    </div>
  `
})
export class ServicemanProfileComponent implements OnInit, OnDestroy {
  route = inject(ActivatedRoute);
  router = inject(Router);
  auth = inject(AuthService);
  fb = inject(FormBuilder);
  
  serviceman = signal<Serviceman | null>(null);
  activeTab = signal<'services' | 'schedule' | 'reviews'>('services');
  
  showBookingModal = signal(false);
  showMessageModal = signal(false);
  bookingSuccess = signal(false);
  isSubmitting = signal(false);
  isSending = signal(false);
  
  messages = signal<Message[]>([]);
  private messageInterval: ReturnType<typeof setInterval> | undefined;
  
  bookingForm = this.fb.group({
    customerName: ['', Validators.required],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    serviceType: ['', Validators.required],
    preferredDate: ['', Validators.required],
    preferredTime: ['', Validators.required],
    problemDescription: ['', Validators.required]
  });

  messageForm = this.fb.group({
    text: ['', Validators.required]
  });

  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.fetchServiceman(id);
    }
    
    // Pre-fill booking form if user is logged in
    const user = this.auth.currentUser();
    if (user) {
      this.bookingForm.patchValue({
        customerName: user.name || user.username,
        phone: user.mobile || '',
        address: user.address || ''
      });
    }
  }

  ngOnDestroy() {
    if (this.messageInterval) {
      clearInterval(this.messageInterval);
    }
  }

  goBack() {
    window.history.back();
  }

  async fetchServiceman(id: string) {
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/serviceman/list`);
      const data = await res.json();
      const found = data.find((s: Serviceman) => s.id === id);
      this.serviceman.set(found || null);
    } catch (e) {
      console.error('Failed to fetch serviceman', e);
    }
  }

  openBookingModal() {
    if (!this.auth.currentUser()) {
      this.router.navigate(['/login']);
      return;
    }
    this.bookingSuccess.set(false);
    this.showBookingModal.set(true);
    if (this.isBrowser) document.body.style.overflow = 'hidden';
  }

  closeBookingModal() {
    this.showBookingModal.set(false);
    if (this.isBrowser) document.body.style.overflow = 'auto';
  }

  async submitBooking() {
    if (this.bookingForm.invalid || !this.serviceman() || !this.auth.currentUser()) return;
    
    this.isSubmitting.set(true);
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...this.bookingForm.value,
          customerId: this.auth.currentUser()!.id,
          servicemanId: this.serviceman()!.id
        })
      });
      
      if (res.ok) {
        this.bookingSuccess.set(true);
        this.bookingForm.reset();
      }
    } catch (e) {
      console.error('Failed to submit booking', e);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  openMessageModal() {
    if (!this.auth.currentUser()) {
      this.router.navigate(['/login']);
      return;
    }
    this.showMessageModal.set(true);
    if (this.isBrowser) document.body.style.overflow = 'hidden';
    this.fetchMessages();
    
    // Poll for new messages
    if (this.isBrowser) {
      this.messageInterval = setInterval(() => this.fetchMessages(), 3000);
    }
  }

  closeMessageModal() {
    this.showMessageModal.set(false);
    if (this.isBrowser) document.body.style.overflow = 'auto';
    if (this.messageInterval) {
      clearInterval(this.messageInterval);
    }
  }

  async fetchMessages() {
    if (!this.serviceman() || !this.auth.currentUser()) return;
    
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/messages?userId=${this.auth.currentUser()!.id}&otherId=${this.serviceman()!.id}`);
      if (res.ok) {
        const data = await res.json();
        this.messages.set(data);
      }
    } catch (e) {
      console.error('Failed to fetch messages', e);
    }
  }

  async sendMessage() {
    if (this.messageForm.invalid || !this.serviceman() || !this.auth.currentUser()) return;
    
    this.isSending.set(true);
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: this.messageForm.value.text,
          senderId: this.auth.currentUser()!.id,
          receiverId: this.serviceman()!.id
        })
      });
      
      if (res.ok) {
        this.messageForm.reset();
        await this.fetchMessages();
      }
    } catch (e) {
      console.error('Failed to send message', e);
    } finally {
      this.isSending.set(false);
    }
  }
}
