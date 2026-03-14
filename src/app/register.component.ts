import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from './auth.service';
import { User } from './types';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex bg-white">
      <!-- Left Side: Illustration/Branding -->
      <div class="hidden lg:flex w-1/2 bg-gradient-to-br from-green-600 to-emerald-800 items-center justify-center relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        
        <!-- Animated Blobs -->
        <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-green-400/30 rounded-full blur-3xl animate-blob"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-400/30 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div class="absolute top-[40%] left-[40%] w-72 h-72 bg-blue-400/20 rounded-full blur-3xl animate-blob animation-delay-4000"></div>

        <div class="relative z-10 text-center px-12">
           <div class="w-24 h-24 bg-white/10 backdrop-blur-md rounded-2xl mx-auto mb-8 flex items-center justify-center border border-white/20 shadow-2xl animate-float">
              <span class="material-icons text-white text-5xl">person_add</span>
           </div>
           <h1 class="text-4xl font-display font-bold text-white mb-4">Join Our Community</h1>
           <p class="text-green-100 text-lg max-w-md mx-auto">Become part of the solution. Whether you need a repair or offer expertise, we welcome you.</p>
           
           <!-- Step Indicator -->
           <div class="mt-12 flex items-center justify-center space-x-4">
              @for (s of [1,2,3,4,5]; track s) {
                <div [class.bg-white]="currentStep() >= s" [class.bg-white/30]="currentStep() < s" class="w-8 h-1 rounded-full transition-all duration-500"></div>
              }
           </div>
        </div>
      </div>

      <!-- Right Side: Form -->
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto h-screen relative">
        <div class="absolute top-0 right-0 w-64 h-64 bg-green-100 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        
        <div class="w-full max-w-md bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-white/50 my-8 relative z-10">
          <div class="text-center mb-8">
            <h2 class="text-3xl font-display font-bold text-gray-900">Create Account</h2>
            <p class="text-gray-500 mt-2">Step {{ currentStep() }} of 5</p>
          </div>
          
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-6">
            
            <!-- STEP 1: Identity -->
            @if (currentStep() === 1) {
              <div class="space-y-4 animate-slide-in">
                <div>
                  <label for="reg-name" class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input id="reg-name" formControlName="name" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Full Name">
                </div>
                <div>
                  <label for="reg-age" class="block text-sm font-medium text-gray-700 mb-1">Age (Must be 18+)</label>
                  <input id="reg-age" formControlName="age" type="number" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Age">
                  @if (registerForm.get('age')?.touched && registerForm.get('age')?.hasError('min')) {
                    <p class="text-xs text-red-500 mt-1">You must be at least 18 years old to register.</p>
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
                <button type="button" (click)="nextStep()" [disabled]="!isStep1Valid()" class="w-full py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed">Next Step</button>
              </div>
            }

            <!-- STEP 2: Contact -->
            @if (currentStep() === 2) {
              <div class="space-y-4 animate-slide-in">
                <div>
                  <label for="reg-email" class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input id="reg-email" formControlName="email" type="email" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="email@example.com">
                </div>
                <div>
                  <label for="reg-mobile" class="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input id="reg-mobile" formControlName="mobile" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="+91 00000 00000">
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
                <div class="flex gap-4">
                  <button type="button" (click)="prevStep()" class="w-1/3 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">Back</button>
                  <button type="button" (click)="nextStep()" [disabled]="!isStep2Valid()" class="w-2/3 py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50">Next Step</button>
                </div>
              </div>
            }

            <!-- STEP 3: Credentials -->
            @if (currentStep() === 3) {
              <div class="space-y-4 animate-slide-in">
                <div>
                  <label for="reg-username" class="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input id="reg-username" formControlName="username" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Username">
                </div>
                <div>
                  <label for="reg-password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input id="reg-password" formControlName="password" type="password" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Password (min 6 chars)">
                </div>
                <div class="flex gap-4">
                  <button type="button" (click)="prevStep()" class="w-1/3 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">Back</button>
                  <button type="button" (click)="nextStep()" [disabled]="!isStep3Valid()" class="w-2/3 py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50">Next Step</button>
                </div>
              </div>
            }

            <!-- STEP 4: Professional (Serviceman) or Skip (Customer) -->
            @if (currentStep() === 4) {
              <div class="space-y-4 animate-slide-in">
                @if (registerForm.get('role')?.value === 'serviceman') {
                  <h3 class="text-lg font-bold text-gray-900">Professional Verification</h3>
                  <div>
                    <label for="reg-address" class="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <input id="reg-address" formControlName="address" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="Full Address">
                  </div>
                  <div>
                    <label for="reg-services" class="block text-sm font-medium text-gray-700 mb-1">Services (comma separated)</label>
                    <input id="reg-services" formControlName="services" type="text" class="block w-full rounded-xl border-gray-300 bg-gray-50 text-gray-900 focus:border-green-500 focus:ring-green-500 p-3 transition-all shadow-sm" placeholder="e.g. Electrical, TV Repair">
                  </div>
                  <div class="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <label for="reg-doc" class="block text-sm font-medium text-blue-900 mb-2">Degree/Work Proof (AI Verification)</label>
                    <div class="flex items-center justify-center w-full">
                        <label for="reg-doc" class="flex flex-col items-center justify-center w-full h-32 border-2 border-blue-300 border-dashed rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors relative">
                            @if (verifying()) {
                              <div class="animate-scan"></div>
                              <div class="flex flex-col items-center justify-center pt-5 pb-6">
                                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                                <p class="text-sm text-blue-600">AI is verifying document...</p>
                              </div>
                            } @else {
                              <div class="flex flex-col items-center justify-center pt-5 pb-6">
                                <span class="material-icons text-blue-400 text-3xl mb-2">cloud_upload</span>
                                <p class="text-sm text-blue-500"><span class="font-semibold">Upload Degree/ID</span></p>
                              </div>
                            }
                            <input id="reg-doc" type="file" (change)="onFileSelected($event)" class="hidden" />
                        </label>
                    </div>
                  </div>
                  <div class="flex gap-4">
                    <button type="button" (click)="prevStep()" class="w-1/3 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">Back</button>
                    <button type="button" (click)="nextStep()" [disabled]="!isStep4Valid()" class="w-2/3 py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all disabled:opacity-50">Next Step</button>
                  </div>
                } @else {
                  <div class="text-center py-8">
                    <span class="material-icons text-green-500 text-6xl mb-4">verified</span>
                    <h3 class="text-xl font-bold text-gray-900">Profile Ready!</h3>
                    <p class="text-gray-500">One last step to verify your contact info.</p>
                  </div>
                  <div class="flex gap-4">
                    <button type="button" (click)="prevStep()" class="w-1/3 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">Back</button>
                    <button type="button" (click)="nextStep()" class="w-2/3 py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all">Continue</button>
                  </div>
                }
              </div>
            }

            <!-- STEP 5: Verification -->
            @if (currentStep() === 5) {
              <div class="space-y-4 animate-slide-in">
                <div class="text-center mb-6">
                  <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto mb-4">
                    <span class="material-icons text-3xl">sms</span>
                  </div>
                  <h3 class="text-xl font-bold text-gray-900">Verify Your Phone</h3>
                  <p class="text-sm text-gray-500">We've sent a code to {{ registerForm.get('mobile')?.value }}</p>
                  @if (otpMessage()) {
                    <p class="text-xs text-green-600 mt-2 font-medium">{{ otpMessage() }}</p>
                  }
                </div>
                
                <div class="flex justify-center space-x-2">
                  <input type="text" maxlength="4" [(ngModel)]="otpCode" [ngModelOptions]="{standalone: true}" class="w-48 h-12 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none bg-gray-50 tracking-widest" placeholder="••••">
                </div>
                
                @if (otpError()) {
                  <p class="text-center text-xs text-red-500 font-bold">{{ otpError() }}</p>
                }
                
                <p class="text-center text-xs text-gray-400">Didn't receive code? <button type="button" (click)="resendOtp()" class="text-green-600 font-bold">Resend</button></p>
                
                <div class="flex gap-4 mt-8">
                  <button type="button" (click)="prevStep()" class="w-1/3 py-3.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">Back</button>
                  <button type="submit" [disabled]="otpCode.length !== 4" class="w-2/3 py-3.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all transform hover:-translate-y-0.5 disabled:opacity-50">Complete Registration</button>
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
export class RegisterComponent {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);
  verifying = signal(false);
  currentStep = signal(1);
  otpCode = '';
  otpError = signal('');
  otpMessage = signal('');
  
  registerForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['customer', Validators.required],
    age: ['', [Validators.required, Validators.min(18)]],
    gender: ['male'],
    address: [''],
    city: ['', Validators.required],
    country: ['', Validators.required],
    mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10,12}$')]],
    services: [''],
    documentImage: ['']
  });

  async nextStep() {
    if (this.currentStep() === 4) {
      // Before moving to step 5, send OTP
      const mobile = this.registerForm.get('mobile')?.value;
      if (mobile) {
        const res = await this.auth.sendOtp(mobile);
        this.otpMessage.set(res.message);
      }
    }
    if (this.currentStep() < 5) {
      this.currentStep.update(s => s + 1);
    }
  }

  async resendOtp() {
    const mobile = this.registerForm.get('mobile')?.value;
    if (mobile) {
      const res = await this.auth.sendOtp(mobile);
      this.otpMessage.set(res.message);
      this.otpError.set('');
    }
  }

  prevStep() {
    if (this.currentStep() > 1) {
      this.currentStep.update(s => s - 1);
    }
  }

  isStep1Valid() {
    const name = this.registerForm.get('name');
    const age = this.registerForm.get('age');
    return name?.valid && age?.valid && Number(age.value) >= 18;
  }

  isStep2Valid() {
    const email = this.registerForm.get('email');
    const mobile = this.registerForm.get('mobile');
    const city = this.registerForm.get('city');
    const country = this.registerForm.get('country');
    return email?.valid && mobile?.valid && city?.valid && country?.valid;
  }

  isStep3Valid() {
    const username = this.registerForm.get('username');
    const password = this.registerForm.get('password');
    return username?.valid && password?.valid;
  }

  isStep4Valid() {
    if (this.registerForm.get('role')?.value === 'customer') return true;
    const address = this.registerForm.get('address');
    const services = this.registerForm.get('services');
    const doc = this.registerForm.get('documentImage');
    return address?.valid && services?.valid && doc?.value;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.verifying.set(true);
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        const result = e.target?.result as string;
        // Store base64 string
        this.registerForm.patchValue({ documentImage: result.split(',')[1] });
        
        // Simulate AI verification delay
        setTimeout(() => {
            this.verifying.set(false);
        }, 2000);
      };
      reader.readAsDataURL(file);
    }
  }

  async onSubmit() {
    if (this.registerForm.valid) {
      const mobile = this.registerForm.get('mobile')?.value;
      if (mobile) {
        const verifyRes = await this.auth.verifyOtp(mobile, this.otpCode);
        if (!verifyRes.success) {
          this.otpError.set(verifyRes.error || 'Invalid verification code');
          return;
        }
      }

      const formValue = this.registerForm.value;
      // Clean up null values to undefined
      const userData: Partial<User> & { password?: string; services?: string; documentImage?: string } = Object.fromEntries(
        Object.entries(formValue).map(([k, v]) => [k, v === null ? undefined : v])
      ) as Partial<User> & { password?: string; services?: string; documentImage?: string };
      await this.auth.register(userData);
      this.router.navigate(['/dashboard']);
    }
  }
}
