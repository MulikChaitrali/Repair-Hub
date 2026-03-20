import { Component, OnInit, inject, signal, computed, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NewsArticle } from './types';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 pt-24 pb-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Header -->
        <div class="mb-12 text-center relative">
          <button (click)="goBack()" class="absolute left-0 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-200 rounded-full transition-colors flex items-center justify-center bg-gray-100 shadow-sm">
            <span class="material-icons text-gray-700">arrow_back</span>
          </button>
          <h1 class="text-4xl font-display font-bold text-gray-900 mb-4">Reuse & Repair News</h1>
          <p class="text-xl text-gray-600 max-w-2xl mx-auto">Stay informed with the latest updates on sustainability, circular economy, and the right to repair movement.</p>
        </div>

        <!-- Filters & Search -->
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div class="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto hide-scrollbar">
            @for (cat of categories; track cat) {
              <button 
                (click)="setCategory(cat)"
                class="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
                [class.bg-green-600]="selectedCategory() === cat"
                [class.text-white]="selectedCategory() === cat"
                [class.bg-gray-100]="selectedCategory() !== cat"
                [class.text-gray-600]="selectedCategory() !== cat"
                [class.hover:bg-gray-200]="selectedCategory() !== cat"
              >
                {{ cat }}
              </button>
            }
          </div>
          
          <div class="relative w-full md:w-64">
            <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
            <input 
              type="text" 
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="Search news..." 
              class="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-xl focus:bg-white focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
            >
          </div>
        </div>

        <!-- Content -->
        @if (loading() && news().length === 0) {
          <!-- Loading Skeletons -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm animate-pulse">
                <div class="h-48 bg-gray-200"></div>
                <div class="p-6">
                  <div class="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div class="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div class="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
                  <div class="h-4 bg-gray-200 rounded w-1/3 mt-auto"></div>
                </div>
              </div>
            }
          </div>
        } @else if (error()) {
          <!-- Error State -->
          <div class="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <span class="material-icons text-5xl text-red-400 mb-4">error_outline</span>
            <h3 class="text-xl font-bold text-gray-900 mb-2">Failed to load news</h3>
            <p class="text-gray-500 mb-6">{{ error() }}</p>
            <button (click)="fetchNews(true)" class="px-6 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors">
              Try Again
            </button>
          </div>
        } @else if (news().length === 0) {
          <!-- Empty State -->
          <div class="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <span class="material-icons text-5xl text-gray-300 mb-4">article</span>
            <h3 class="text-xl font-bold text-gray-900 mb-2">No news found</h3>
            <p class="text-gray-500">We couldn't find any articles matching your criteria.</p>
            @if (searchQuery() || selectedCategory() !== 'All') {
              <button (click)="resetFilters()" class="mt-6 px-6 py-2 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors">
                Clear Filters
              </button>
            }
          </div>
        } @else {
          <!-- News Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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

          <!-- Load More -->
          @if (hasMore()) {
            <div class="mt-12 text-center">
              <button 
                (click)="loadMore()" 
                [disabled]="loading()"
                class="px-8 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
              >
                @if (loading()) {
                  <span class="material-icons animate-spin text-gray-400">refresh</span>
                  Loading...
                } @else {
                  Load More Articles
                }
              </button>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .hide-scrollbar::-webkit-scrollbar {
      display: none;
    }
    .hide-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
  `]
})
export class NewsComponent implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  news = signal<NewsArticle[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  categories = ['All', 'Sustainability', 'Repair', 'E-Waste', 'Upcycling', 'Circular Economy'];
  selectedCategory = signal('All');
  searchQuery = signal('');
  
  currentPage = signal(1);
  totalPages = signal(1);
  hasMore = computed(() => this.currentPage() < this.totalPages());

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit() {
    if (!this.isBrowser) {
      this.loading.set(false);
      return;
    }
    if (!this.auth.currentUser()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/news', message: 'Login to explore all reuse and repair news and updates.' } });
      return;
    }
    this.fetchNews(true);
  }

  goBack() {
    window.history.back();
  }

  setCategory(category: string) {
    this.selectedCategory.set(category);
    this.fetchNews(true);
  }

  onSearchChange() {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.fetchNews(true);
    }, 500); // Debounce search
  }

  resetFilters() {
    this.selectedCategory.set('All');
    this.searchQuery.set('');
    this.fetchNews(true);
  }

  loadMore() {
    if (!this.loading() && this.hasMore()) {
      this.currentPage.update(p => p + 1);
      this.fetchNews(false);
    }
  }

  fetchNews(reset = false) {
    if (reset) {
      this.currentPage.set(1);
      this.news.set([]);
    }
    
    this.loading.set(true);
    this.error.set(null);

    const params: Record<string, string> = {
      page: this.currentPage().toString(),
      limit: '9'
    };

    if (this.selectedCategory() !== 'All') {
      params['category'] = this.selectedCategory();
    }

    if (this.searchQuery()) {
      params['search'] = this.searchQuery();
    }

    this.http.get<{articles: NewsArticle[], totalPages: number}>('/api/news', { params }).subscribe({
      next: (res) => {
        if (reset) {
          this.news.set(res.articles);
        } else {
          this.news.update(current => [...current, ...res.articles]);
        }
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching news:', err);
        this.error.set('Failed to load news articles. Please try again later.');
        this.loading.set(false);
      }
    });
  }
}
