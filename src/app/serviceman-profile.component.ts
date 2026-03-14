import { Component, inject, signal, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Serviceman } from './types';

@Component({
  selector: 'app-serviceman-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      @if (serviceman()) {
        <div class="max-w-5xl mx-auto">
          <!-- Profile Header -->
          <div class="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div class="h-32 bg-gradient-to-r from-green-600 to-blue-600 relative">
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
                        <span class="material-icons text-blue-500 text-xl" title="Verified Expert">verified</span>
                    </div>
                    <p class="text-gray-500 flex items-center gap-1">
                        <span class="material-icons text-sm">location_on</span>
                        {{ serviceman()!.address }}
                    </p>
                </div>
                <div class="flex gap-3">
                    <button class="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors">Message</button>
                    <button class="px-6 py-2.5 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20">Book Now</button>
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
                            <span class="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium border border-blue-100">{{ spec }}</span>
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
                                    <p class="text-sm font-bold text-gray-900 mt-1">$40 - $80</p>
                                </div>
                            </li>
                             <li class="flex items-start gap-3 pb-4 border-b border-gray-50 last:border-0">
                                <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                    <span class="material-icons">settings_suggest</span>
                                </div>
                                <div>
                                    <h4 class="font-medium text-gray-900">Maintenance Check</h4>
                                    <p class="text-sm text-gray-500">Preventative maintenance to extend device life.</p>
                                    <p class="text-sm font-bold text-gray-900 mt-1">$30</p>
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
    </div>
  `
})
export class ServicemanProfileComponent implements OnInit {
  route = inject(ActivatedRoute);
  serviceman = signal<Serviceman | null>(null);
  activeTab = signal<'services' | 'schedule' | 'reviews'>('services');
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
}
