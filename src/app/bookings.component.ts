import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from './auth.service';
import { PLATFORM_ID } from '@angular/core';
import { Booking } from './types';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 pb-20">
      <!-- Header -->
      <div class="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button (click)="goBack()" class="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <span class="material-icons">arrow_back</span>
            </button>
            <h1 class="text-xl font-bold text-gray-900">My Bookings</h1>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-xs">
              {{ auth.currentUser()?.name?.charAt(0) }}
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-4xl mx-auto px-4 py-8">
        <!-- Tabs -->
        <div class="flex gap-4 mb-8">
          <button 
            (click)="filter.set('all')"
            [class.bg-gray-900]="filter() === 'all'"
            [class.text-white]="filter() === 'all'"
            [class.bg-white]="filter() !== 'all'"
            class="px-6 py-2 rounded-full font-medium shadow-sm transition-all">
            All
          </button>
          <button 
            (click)="filter.set('pending')"
            [class.bg-gray-900]="filter() === 'pending'"
            [class.text-white]="filter() === 'pending'"
            [class.bg-white]="filter() !== 'pending'"
            class="px-6 py-2 rounded-full font-medium shadow-sm transition-all">
            Upcoming
          </button>
          <button 
            (click)="filter.set('completed')"
            [class.bg-gray-900]="filter() === 'completed'"
            [class.text-white]="filter() === 'completed'"
            [class.bg-white]="filter() !== 'completed'"
            class="px-6 py-2 rounded-full font-medium shadow-sm transition-all">
            Past
          </button>
        </div>

        @if (isLoading()) {
          <div class="flex flex-col items-center justify-center py-20">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
            <p class="text-gray-500">Loading your history...</p>
          </div>
        } @else if (filteredBookings().length === 0) {
          <div class="bg-white rounded-[2rem] p-12 text-center shadow-sm border border-gray-100">
            <div class="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span class="material-icons text-gray-300 text-4xl">event_busy</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 mb-2">No bookings found</h2>
            <p class="text-gray-500 mb-8">You haven't made any bookings in this category yet.</p>
            <button routerLink="/dashboard" class="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors">
              Book a Service
            </button>
          </div>
        } @else {
          <div class="space-y-4">
            @for (booking of filteredBookings(); track booking.id) {
              <div class="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div class="flex items-start justify-between mb-4">
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400">
                      <span class="material-icons">engineering</span>
                    </div>
                    <div>
                      <h3 class="font-bold text-gray-900">{{ booking.serviceType || 'Service' }}</h3>
                      <p class="text-sm text-gray-500">with {{ booking.servicemanId }}</p>
                    </div>
                  </div>
                  <span 
                    [class.bg-yellow-100]="booking.status === 'pending'"
                    [class.text-yellow-700]="booking.status === 'pending'"
                    [class.bg-green-100]="booking.status === 'accepted' || booking.status === 'completed'"
                    [class.text-green-700]="booking.status === 'accepted' || booking.status === 'completed'"
                    [class.bg-red-100]="booking.status === 'cancelled' || booking.status === 'declined'"
                    [class.text-red-700]="booking.status === 'cancelled' || booking.status === 'declined'"
                    class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    {{ booking.status }}
                  </span>
                </div>
                
                <div class="grid grid-cols-2 gap-4 py-4 border-t border-gray-50">
                  <div class="flex items-center gap-2 text-gray-600">
                    <span class="material-icons text-sm">calendar_today</span>
                    <span class="text-sm font-medium">{{ booking.preferredDate | date:'mediumDate' }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-gray-600">
                    <span class="material-icons text-sm">schedule</span>
                    <span class="text-sm font-medium">{{ booking.preferredTime }}</span>
                  </div>
                </div>

                @if (booking.status === 'pending') {
                  <div class="pt-4 border-t border-gray-50 flex gap-2">
                    <button (click)="openEditModal(booking)" class="flex-1 py-2 text-sm font-bold text-green-600 hover:bg-green-50 rounded-lg transition-colors flex items-center justify-center gap-1">
                      <span class="material-icons text-sm">edit</span>
                      Reschedule
                    </button>
                    <button (click)="cancelBooking(booking.id)" class="flex-1 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1">
                      <span class="material-icons text-sm">close</span>
                      Cancel
                    </button>
                  </div>
                } @else if (booking.status === 'completed' || booking.status === 'cancelled') {
                  <div class="pt-4 border-t border-gray-50 flex gap-2">
                    <button (click)="openReportModal(booking)" class="flex-1 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1">
                      <span class="material-icons text-sm">report</span>
                      Report Issue
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>

      <!-- Edit Modal -->
      @if (editingBooking()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div class="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl animate-scale-in">
            <h3 class="text-2xl font-bold text-gray-900 mb-6">Reschedule Booking</h3>
            
            <div class="space-y-4 mb-8">
              <div>
                <label for="edit-date" class="block text-sm font-bold text-gray-700 mb-2">New Date</label>
                <input id="edit-date" type="date" [(ngModel)]="editDate" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none">
              </div>
              <div>
                <label for="edit-time" class="block text-sm font-bold text-gray-700 mb-2">New Time</label>
                <input id="edit-time" type="time" [(ngModel)]="editTime" class="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none">
              </div>
            </div>

            <div class="flex gap-4">
              <button (click)="editingBooking.set(null)" class="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors">
                Cancel
              </button>
              <button (click)="updateBooking()" [disabled]="isUpdating()" class="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50">
                {{ isUpdating() ? 'Updating...' : 'Save Changes' }}
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Report Modal -->
      @if (showReportModal()) {
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300">
            <div class="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 class="text-xl font-bold text-gray-900">Report an Issue</h3>
              <button (click)="closeReportModal()" class="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <span class="material-icons">close</span>
              </button>
            </div>
            
            <div class="p-6">
              @if (reportSuccess()) {
                <div class="text-center py-8">
                  <div class="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="material-icons text-3xl">check_circle</span>
                  </div>
                  <h4 class="text-xl font-bold text-gray-900 mb-2">Report Submitted</h4>
                  <p class="text-gray-500 mb-6">Thank you for your feedback. We will investigate this issue immediately.</p>
                  <button (click)="closeReportModal()" class="w-full py-3 bg-gray-900 text-white font-bold rounded-xl">Close</button>
                </div>
              } @else {
                <form [formGroup]="reportForm" (ngSubmit)="submitReport()" class="space-y-4">
                  <div>
                    <label for="report-reason" class="block text-sm font-bold text-gray-700 mb-2">Reason for Reporting</label>
                    <select id="report-reason" formControlName="reason" class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all">
                      <option value="">Select a reason</option>
                      <option value="no_show">Service provider didn't show up</option>
                      <option value="poor_quality">Poor quality of work</option>
                      <option value="overcharged">Overcharged for service</option>
                      <option value="unprofessional">Unprofessional behavior</option>
                      <option value="other">Other issue</option>
                    </select>
                  </div>
                  
                  <div>
                    <label for="report-details" class="block text-sm font-bold text-gray-700 mb-2">Details</label>
                    <textarea 
                      id="report-details"
                      formControlName="description" 
                      rows="4" 
                      placeholder="Please provide more details about the issue..."
                      class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none"
                    ></textarea>
                  </div>

                  <div class="flex gap-3 pt-4">
                    <button type="button" (click)="closeReportModal()" class="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors">
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      [disabled]="reportForm.invalid || isReporting()"
                      class="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl shadow-lg hover:bg-red-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      @if (isReporting()) {
                        <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      }
                      Submit Report
                    </button>
                  </div>
                </form>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: []
})
export class BookingsComponent implements OnInit {
  auth = inject(AuthService);
  router = inject(Router);
  fb = inject(FormBuilder);
  platformId = inject(PLATFORM_ID);
  isBrowser = isPlatformBrowser(this.platformId);

  bookings = signal<Booking[]>([]);
  isLoading = signal(true);
  filter = signal<'all' | 'pending' | 'completed'>('all');

  editingBooking = signal<Booking | null>(null);
  editDate = '';
  editTime = '';
  isUpdating = signal(false);

  // Report logic
  showReportModal = signal(false);
  isReporting = signal(false);
  reportSuccess = signal(false);
  reportingBooking = signal<Booking | null>(null);
  reportForm = this.fb.group({
    reason: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]]
  });

  filteredBookings = computed(() => {
    const all = this.bookings();
    const f = this.filter();
    if (f === 'all') return all;
    if (f === 'pending') return all.filter(b => b.status === 'pending' || b.status === 'accepted');
    return all.filter(b => b.status === 'completed');
  });

  ngOnInit() {
    if (!this.auth.currentUser()) {
      this.router.navigate(['/login']);
      return;
    }
    this.fetchBookings();
  }

  async fetchBookings() {
    this.isLoading.set(true);
    try {
      const userId = this.auth.currentUser()?.id;
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/bookings?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        this.bookings.set(data.sort((a: Booking, b: Booking) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }
    } catch (e) {
      console.error('Failed to fetch bookings', e);
    } finally {
      this.isLoading.set(false);
    }
  }

  openEditModal(booking: Booking) {
    this.editingBooking.set(booking);
    this.editDate = booking.preferredDate;
    this.editTime = booking.preferredTime;
  }

  async updateBooking() {
    const booking = this.editingBooking();
    if (!booking) return;

    this.isUpdating.set(true);
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferredDate: this.editDate,
          preferredTime: this.editTime
        })
      });

      if (res.ok) {
        await this.fetchBookings();
        this.editingBooking.set(null);
      }
    } catch (e) {
      console.error('Failed to update booking', e);
    } finally {
      this.isUpdating.set(false);
    }
  }

  async cancelBooking(id: string) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' })
      });

      if (res.ok) {
        await this.fetchBookings();
      }
    } catch (e) {
      console.error('Failed to cancel booking', e);
    }
  }

  openReportModal(booking: Booking) {
    this.reportingBooking.set(booking);
    this.reportForm.reset();
    this.reportSuccess.set(false);
    this.showReportModal.set(true);
    if (this.isBrowser) document.body.style.overflow = 'hidden';
  }

  closeReportModal() {
    this.showReportModal.set(false);
    this.reportingBooking.set(null);
    if (this.isBrowser) document.body.style.overflow = 'auto';
  }

  goBack() {
    window.history.back();
  }

  async submitReport() {
    const booking = this.reportingBooking();
    if (this.reportForm.invalid || !booking || !this.auth.currentUser()) return;
    
    this.isReporting.set(true);
    try {
      const baseUrl = this.isBrowser ? '' : 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...this.reportForm.value,
          reporterId: this.auth.currentUser()!.id,
          servicemanId: booking.servicemanId,
          bookingId: booking.id
        })
      });

      if (res.ok) {
        this.reportSuccess.set(true);
      }
    } catch (e) {
      console.error('Failed to submit report', e);
    } finally {
      this.isReporting.set(false);
    }
  }
}
