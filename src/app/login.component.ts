import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex bg-white">
      <!-- Left Side: Illustration/Branding -->
      <div class="hidden lg:flex w-1/2 bg-gradient-to-br from-green-600 to-green-800 items-center justify-center relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div class="relative z-10 text-center px-12">
           <div class="w-24 h-24 bg-white/10 backdrop-blur-md rounded-2xl mx-auto mb-8 flex items-center justify-center border border-white/20 shadow-2xl">
              <span class="material-icons text-white text-5xl">recycling</span>
           </div>
           <h1 class="text-4xl font-display font-bold text-white mb-4">Join the Green Revolution</h1>
           <p class="text-green-100 text-lg max-w-md mx-auto">Connect with top-tier repair experts and give your electronics a second life.</p>
        </div>
        <!-- Decorative Circles -->
        <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-green-400/20 rounded-full blur-3xl"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-400/20 rounded-full blur-3xl"></div>
      </div>

      <!-- Right Side: Form -->
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50 relative">
        <button (click)="goBack()" class="absolute top-8 left-8 p-2 rounded-full bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-center z-20">
          <span class="material-icons text-gray-600">arrow_back</span>
        </button>
        <div class="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <div class="text-center mb-8">
            <h2 class="text-3xl font-display font-bold text-gray-900">Welcome Back</h2>
            <p class="text-gray-500 mt-2">Sign in to access your repair hub</p>
          </div>
          
          @if (infoMessage()) {
            <div class="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3">
              <span class="material-icons text-blue-500">info</span>
              <p class="text-sm text-blue-800">{{ infoMessage() }}</p>
            </div>
          }
          
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
            @if (!showOtpStep()) {
              <div>
                <label for="identifier" class="block text-sm font-medium text-gray-700 mb-2">Username, Email or Mobile</label>
                <input id="identifier" type="text" formControlName="identifier" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Enter username, email or mobile">
              </div>

              <div>
                <div class="flex justify-between items-center mb-2">
                  <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
                  <button type="button" (click)="showForgotModal = true" class="text-xs font-bold text-green-600 hover:underline">Forgot Password?</button>
                </div>
                <input id="password" type="password" formControlName="password" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="••••••••">
              </div>

              <div>
                <fieldset>
                  <legend class="block text-sm font-medium text-gray-700 mb-2">Role</legend>
                  <div class="grid grid-cols-2 gap-4">
                    <label class="cursor-pointer">
                      <input type="radio" formControlName="role" value="customer" class="peer sr-only">
                      <div class="rounded-xl border-2 border-gray-200 p-4 text-center hover:bg-gray-50 peer-checked:border-green-500 peer-checked:bg-green-50 transition-all">
                        <span class="material-icons text-gray-400 peer-checked:text-green-600 block mb-1">person</span>
                        <span class="text-sm font-medium text-gray-600 peer-checked:text-green-700">Customer</span>
                      </div>
                    </label>
                    <label class="cursor-pointer">
                      <input type="radio" formControlName="role" value="serviceman" class="peer sr-only">
                      <div class="rounded-xl border-2 border-gray-200 p-4 text-center hover:bg-gray-50 peer-checked:border-green-500 peer-checked:bg-green-50 transition-all">
                        <span class="material-icons text-gray-400 peer-checked:text-green-600 block mb-1">engineering</span>
                        <span class="text-sm font-medium text-gray-600 peer-checked:text-green-700">Serviceman</span>
                      </div>
                    </label>
                  </div>
                </fieldset>
              </div>

              <button type="submit" class="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all transform hover:-translate-y-0.5">
                Sign In
              </button>
            } @else {
              <div class="text-center">
                <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto mb-4">
                  <span class="material-icons text-3xl">sms</span>
                </div>
                <h3 class="text-xl font-bold text-gray-900">Verification Required</h3>
                <p class="text-sm text-gray-500 mb-4">We've sent a code to your mobile number</p>
                @if (otpMessage()) {
                  <p class="text-xs text-green-600 mb-4 font-medium">{{ otpMessage() }}</p>
                }
                
                <input type="text" maxlength="4" [(ngModel)]="otpCode" [ngModelOptions]="{standalone: true}" class="w-full h-12 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none bg-gray-50 tracking-widest mb-4" placeholder="••••">
                
                @if (otpError()) {
                  <p class="text-xs text-red-500 font-bold mb-4">{{ otpError() }}</p>
                }

                <button type="button" (click)="verifyAndLogin()" class="w-full py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all mb-4">
                  Verify & Sign In
                </button>
                <button type="button" (click)="showOtpStep.set(false)" class="text-sm text-gray-500 hover:underline">Back to Login</button>
              </div>
            }
            
            <div class="relative flex items-center justify-center my-6">
                <div class="border-t border-gray-200 w-full"></div>
                <span class="bg-white px-4 text-xs text-gray-400 uppercase font-bold absolute">Or continue with</span>
            </div>
            
            <button type="button" (click)="loginWithGoogle()" class="w-full flex items-center justify-center py-3 px-4 border border-gray-200 rounded-xl shadow-sm text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 transition-all">
                <img src="https://www.google.com/favicon.ico" class="w-4 h-4 mr-2" alt="Google">
                Sign in with Google
            </button>
          </form>

          <div class="mt-8 text-center">
            <p class="text-sm text-gray-500">
              Don't have an account? 
              <a routerLink="/register" class="font-medium text-green-600 hover:text-green-500 transition-colors">Create an account</a>
            </p>
          </div>
        </div>
      </div>

      <!-- Forgot Password Modal -->
      @if (showForgotModal) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div class="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl">
                <h3 class="text-2xl font-display font-bold text-gray-900 mb-4">Reset Password</h3>
                <p class="text-gray-500 mb-6">Enter your email address and we'll send you a link to reset your password.</p>
                <div class="space-y-4">
                    <div>
                        <label for="forgot-email" class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input id="forgot-email" type="email" class="block w-full rounded-xl border-gray-300 bg-gray-50 p-3" placeholder="email@example.com">
                    </div>
                    <button (click)="showForgotModal = false" class="w-full py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all">Send Reset Link</button>
                    <button (click)="showForgotModal = false" class="w-full py-3 text-gray-500 font-bold hover:underline">Cancel</button>
                </div>
            </div>
        </div>
      }
    </div>
  `
})
export class LoginComponent implements OnInit {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  showForgotModal = false;
  showOtpStep = signal(false);
  otpCode = '';
  otpError = signal('');
  otpMessage = signal('');
  infoMessage = signal('');
  returnUrl = '/dashboard';

  loginForm = this.fb.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required],
    role: ['customer', Validators.required]
  });

  goBack() {
    window.history.back();
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['message']) {
        this.infoMessage.set(params['message']);
      }
      if (params['returnUrl']) {
        this.returnUrl = params['returnUrl'];
      }
    });

    if (this.auth.currentUser()) {
      this.router.navigate([this.returnUrl]);
    }
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      const { identifier, role, password } = this.loginForm.value;
      
      // If identifier looks like a mobile number, trigger OTP
      if (identifier?.match(/^[0-9]{10,12}$/)) {
        const res = await this.auth.sendOtp(identifier);
        this.otpMessage.set(res.message);
        this.showOtpStep.set(true);
        return;
      }

      const res = await this.auth.login(identifier!, role!, password!);
      if (res.user) {
        this.router.navigate([this.returnUrl]);
      } else {
        alert(res.error || 'Invalid credentials');
      }
    }
  }

  async verifyAndLogin() {
    const { identifier, role, password } = this.loginForm.value;
    const res = await this.auth.login(identifier!, role!, password!, this.otpCode);
    if (res.user) {
      this.router.navigate([this.returnUrl]);
    } else {
      this.otpError.set(res.error || 'Invalid verification code');
    }
  }

  async loginWithGoogle() {
    // Mock Google Login
    await this.auth.login('google_user', 'customer');
    this.router.navigate([this.returnUrl]);
  }
}
