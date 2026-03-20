import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex bg-white">
      <!-- Left Side: Illustration/Branding -->
      <div class="hidden lg:flex w-1/2 bg-gradient-to-br from-green-600 to-green-800 items-center justify-center relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        
        <!-- Animated Blobs -->
        <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-green-400/30 rounded-full blur-3xl animate-blob"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-400/30 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div class="absolute top-[40%] left-[40%] w-72 h-72 bg-green-400/20 rounded-full blur-3xl animate-blob animation-delay-4000"></div>

        <div class="relative z-10 text-center px-12">
           <div class="w-24 h-24 bg-white/10 backdrop-blur-md rounded-2xl mx-auto mb-8 flex items-center justify-center border border-white/20 shadow-2xl animate-float">
              <span class="material-icons text-white text-5xl">person_add</span>
           </div>
           <h1 class="text-4xl font-display font-bold text-white mb-4">Join Our Community</h1>
           <p class="text-green-100 text-lg max-w-md mx-auto">Become part of the solution. Whether you need a repair or offer expertise, we welcome you.</p>
           
           <!-- Step Indicator -->
           <div class="mt-12 flex items-center justify-center space-x-4">
              @for (s of [1,2]; track s) {
                <div [class.bg-white]="currentStep() >= s" [class.bg-white/30]="currentStep() < s" class="w-12 h-1.5 rounded-full transition-all duration-500"></div>
              }
           </div>
        </div>
      </div>

      <!-- Right Side: Form -->
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto h-screen relative">
        <button (click)="goBack()" class="absolute top-8 left-8 p-2 rounded-full bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-center z-20">
          <span class="material-icons text-gray-600">arrow_back</span>
        </button>
        <div class="absolute top-0 right-0 w-64 h-64 bg-green-100 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        
        <div class="w-full max-w-md bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-white/50 my-8 relative z-10">
          <div class="text-center mb-8">
            <h2 class="text-3xl font-display font-bold text-gray-900">Create Account</h2>
            <p class="text-gray-500 mt-2">Step {{ currentStep() }} of 2</p>
          </div>
          
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-6">
            
            @if (errorMessage()) {
              <div class="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm animate-shake">
                {{ errorMessage() }}
              </div>
            }

            @if (statusMessage()) {
              <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-600 text-sm animate-fade-in">
                {{ statusMessage() }}
              </div>
            }

            <!-- STEP 1: Basic Details -->
            @if (currentStep() === 1) {
              <div class="space-y-4 animate-slide-in">
                <div>
                  <label for="reg-name" class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input id="reg-name" formControlName="name" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Full Name">
                  @if (registerForm.get('name')?.touched && registerForm.get('name')?.invalid) {
                    <p class="text-xs text-red-500 mt-1">Full name is required.</p>
                  }
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label for="reg-age" class="block text-sm font-medium text-gray-700 mb-1">Age</label>
                    <input id="reg-age" formControlName="age" type="number" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Age">
                    @if (registerForm.get('age')?.touched && registerForm.get('age')?.invalid) {
                      <p class="text-xs text-red-500 mt-1">Min age is 18.</p>
                    }
                  </div>
                  <div>
                    <label for="reg-mobile" class="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                    <input id="reg-mobile" formControlName="mobile" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="10-digit number">
                    @if (registerForm.get('mobile')?.touched && registerForm.get('mobile')?.invalid) {
                      <p class="text-xs text-red-500 mt-1">Enter a valid 10-digit number.</p>
                    }
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label for="reg-city" class="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input id="reg-city" formControlName="city" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="City">
                  </div>
                  <div>
                    <label for="reg-country" class="block text-sm font-medium text-gray-700 mb-1">Country</label>
                    <input id="reg-country" formControlName="country" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Country">
                  </div>
                </div>
                <div>
                  <label for="reg-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input id="reg-email" formControlName="email" type="email" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="email@example.com">
                  @if (registerForm.get('email')?.touched && registerForm.get('email')?.invalid) {
                    <p class="text-xs text-red-500 mt-1">Enter a valid email address.</p>
                  }
                </div>
                <div>
                  <fieldset>
                    <legend class="block text-sm font-medium text-gray-700 mb-2">I am a...</legend>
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
                <button type="button" (click)="nextStep()" [disabled]="!isStep1Valid()" class="w-full py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
              </div>
            }

            <!-- STEP 2: Account Setup -->
            @if (currentStep() === 2) {
              <div class="space-y-4 animate-slide-in">
                <div>
                  <label for="reg-username" class="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input id="reg-username" formControlName="username" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Username">
                  @if (registerForm.get('username')?.touched && registerForm.get('username')?.invalid) {
                    <p class="text-xs text-red-500 mt-1">Username must be at least 3 characters.</p>
                  }
                </div>
                <div>
                  <label for="reg-password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input id="reg-password" formControlName="password" type="password" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Min 8 chars, letters & numbers">
                  @if (registerForm.get('password')?.touched && registerForm.get('password')?.invalid) {
                    <p class="text-xs text-red-500 mt-1">Password must be at least 8 characters and include both letters and numbers.</p>
                  }
                </div>
                <div>
                  <label for="reg-confirm-password" class="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                  <input id="reg-confirm-password" formControlName="confirmPassword" type="password" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Confirm Password">
                  @if (registerForm.get('confirmPassword')?.touched && registerForm.hasError('mismatch')) {
                    <p class="text-xs text-red-500 mt-1">Passwords do not match.</p>
                  }
                </div>

                @if (registerForm.get('role')?.value === 'serviceman') {
                  <div class="pt-4 border-t border-gray-100">
                    <h3 class="text-sm font-bold text-gray-900 mb-2">Professional Info</h3>
                    <div class="space-y-3">
                      <input formControlName="address" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Full Address">
                      <input formControlName="services" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Services (e.g. Electrical, Plumbing)">
                    </div>
                  </div>
                }

                <div class="flex gap-4">
                  <button type="button" (click)="prevStep()" class="w-1/3 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">Back</button>
                  <button type="submit" [disabled]="!registerForm.valid || isSubmitting()" class="w-2/3 py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50">
                    {{ isSubmitting() ? 'Processing...' : 'Create Account' }}
                  </button>
                </div>
              </div>
            }

            <!-- OTP VERIFICATION MODAL -->
            @if (showOtpModal()) {
              <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div class="w-full max-w-sm bg-white rounded-2xl p-8 shadow-2xl animate-scale-in">
                  <div class="text-center mb-6">
                    <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto mb-4">
                      <span class="material-icons text-3xl">mark_email_read</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900">Verify Email</h3>
                    <p class="text-sm text-gray-500">We've sent a code to {{ registerForm.get('email')?.value }}</p>
                    @if (otpMessage()) {
                      <p class="text-xs text-green-600 mt-2 font-medium">{{ otpMessage() }}</p>
                    }
                  </div>
                  
                  <div class="flex justify-center mb-6">
                    <input type="text" maxlength="6" [(ngModel)]="otpCode" [ngModelOptions]="{standalone: true}" class="w-full h-14 text-center text-3xl font-bold border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none bg-gray-50 tracking-[0.5em]" placeholder="••••••">
                  </div>
                  
                  @if (otpError()) {
                    <p class="text-center text-xs text-red-500 font-bold mb-4">{{ otpError() }}</p>
                  }
                  
                  <div class="space-y-3">
                    <button type="button" (click)="verifyAndRegister()" [disabled]="otpCode.length !== 6 || isVerifying()" class="w-full py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50">
                      {{ isVerifying() ? 'Verifying...' : 'Verify & Create' }}
                    </button>
                    <button type="button" (click)="showOtpModal.set(false)" class="w-full py-2 text-sm text-gray-500 font-medium">Cancel</button>
                  </div>
                </div>
              </div>
            }

          </form>
          
          <div class="mt-8 text-center">
            <p class="text-sm text-gray-500">
              Already have an account? 
              <a routerLink="/login" class="font-medium text-green-600 hover:text-green-500 transition-colors">Login</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent implements OnInit {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);
  
  currentStep = signal(1);
  isSubmitting = signal(false);
  showOtpModal = signal(false);
  isVerifying = signal(false);
  errorMessage = signal('');
  statusMessage = signal('');
  otpCode = '';
  otpError = signal('');
  otpMessage = signal('');
  
  registerForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [
      Validators.required, 
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/)
    ]],
    confirmPassword: ['', Validators.required],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['customer', Validators.required],
    age: ['', [Validators.required, Validators.min(18)]],
    city: ['', Validators.required],
    country: ['', Validators.required],
    mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    address: [''],
    services: [''],
    documentImage: ['']
  }, { validators: this.passwordMatchValidator });

  goBack() {
    window.history.back();
  }

  ngOnInit() {
    if (this.auth.currentUser()) {
      this.router.navigate(['/dashboard']);
    }
  }

  passwordMatchValidator(g: AbstractControl) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  nextStep() {
    if (this.isStep1Valid()) {
      this.currentStep.set(2);
    }
  }

  prevStep() {
    if (this.currentStep() === 2) {
      this.currentStep.set(1);
    }
  }

  isStep1Valid() {
    const fields = ['name', 'age', 'city', 'country', 'email', 'mobile'];
    return fields.every(f => this.registerForm.get(f)?.valid);
  }

  async onSubmit() {
    this.errorMessage.set('');
    this.statusMessage.set('');
    
    if (this.registerForm.valid) {
      this.isSubmitting.set(true);
      this.statusMessage.set('Sending verification code...');
      try {
        const email = this.registerForm.get('email')?.value;
        if (email) {
          const res = await this.auth.sendEmailOtp(email);
          if (res.success) {
            this.otpMessage.set(res.message);
            this.showOtpModal.set(true);
            this.statusMessage.set('');
          } else {
            this.errorMessage.set(res.error || 'Failed to send OTP. Please try again.');
            this.statusMessage.set('');
          }
        } else {
          this.errorMessage.set('Email address is missing. Please go back to step 1.');
          this.statusMessage.set('');
        }
      } catch (err) {
        console.error('Registration error:', err);
        this.errorMessage.set('A network error occurred. Please check your connection.');
        this.statusMessage.set('');
      } finally {
        this.isSubmitting.set(false);
      }
    } else {
      this.errorMessage.set('Please check the form for errors.');
      this.registerForm.markAllAsTouched();
      
      // Check for specific errors to help the user
      if (this.registerForm.hasError('mismatch')) {
        this.errorMessage.set('Passwords do not match.');
      } else if (this.registerForm.get('password')?.invalid) {
        this.errorMessage.set('Password must be at least 8 characters and include both letters and numbers.');
      } else if (this.registerForm.get('username')?.invalid) {
        this.errorMessage.set('Username must be at least 3 characters.');
      }
    }
  }

  async verifyAndRegister() {
    this.isVerifying.set(true);
    this.otpError.set('');
    try {
      const email = this.registerForm.get('email')?.value;
      if (email) {
        const verifyRes = await this.auth.verifyEmailOtp(email, this.otpCode);
        if (verifyRes.success) {
          const formValue = this.registerForm.value;
          const userData = { ...formValue };
          delete userData.confirmPassword;
          
          const res = await this.auth.register(userData as never);
          if (res.user) {
            this.router.navigate(['/dashboard']);
          } else {
            this.otpError.set(res.error || 'Registration failed');
          }
        } else {
          this.otpError.set(verifyRes.error || 'Invalid OTP');
        }
      }
    } catch {
      this.otpError.set('Verification failed');
    } finally {
      this.isVerifying.set(false);
    }
  }
}
