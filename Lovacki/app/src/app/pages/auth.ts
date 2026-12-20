import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClubFacade } from '../application/club-facade';
import { Member } from '../core/models';
import { LanguageButton } from '../ui/language-button';

@Component({
  selector: 'app-auth',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LanguageButton],
  template: `
    <section class="auth">
      <div class="panel">
      <div class="top">
        <app-language-button [language]="club.state().language" (changed)="club.setLanguage($event)" />
      </div>
      <div class="brand">
        <img src="icons/duck.svg" width="96" height="96" alt="" />
        <h1>LD Patka</h1>
        <p>{{ s().splashClub }}</p>
      </div>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          <span>{{ s().firstName }}</span>
          <input formControlName="firstName" autocomplete="given-name" />
        </label>
        <label>
          <span>{{ s().lastName }}</span>
          <input formControlName="lastName" autocomplete="family-name" />
        </label>
        <label>
          <span>{{ s().licenseNumber }}</span>
          <input formControlName="licenseNumber" autocomplete="username" />
        </label>
        @if (step() === 'password') {
          <label>
            <span>{{ s().password }}</span>
            <input formControlName="password" type="password" autocomplete="current-password" />
          </label>
        }
        @if (step() === 'create') {
          <p class="hint">{{ s().createPasswordBody }}</p>
          <label>
            <span>{{ s().password }}</span>
            <input formControlName="password" type="password" autocomplete="new-password" />
          </label>
          <label>
            <span>{{ s().confirmPassword }}</span>
            <input formControlName="confirm" type="password" autocomplete="new-password" />
          </label>
        }
        @if (club.state().authError; as error) {
          <p class="error" role="alert">{{ error }}</p>
        }
        <button class="primary" type="submit">
          {{ step() === 'create' ? s().createPassword : s().login }}
        </button>
      </form>
      <p class="seed">{{ s().seedHint }}</p>
      </div>
    </section>
  `,
  styleUrl: './auth.scss',
})
export class AuthPage {
  readonly club = inject(ClubFacade);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly step = signal<'identity' | 'create' | 'password'>('identity');
  readonly s = this.club.strings;
  readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    licenseNumber: ['', Validators.required],
    password: [''],
    confirm: [''],
  });
  private member: Member | null = null;

  async submit(): Promise<void> {
    const value = this.form.getRawValue();
    if (this.step() === 'identity') {
      const member = await this.club.findLoginMember(
        value.firstName,
        value.lastName,
        value.licenseNumber,
      );
      if (!member) {
        return;
      }
      this.member = member;
      this.step.set(this.club.memberHasPassword(member) ? 'password' : 'create');
      return;
    }
    if (!this.member) {
      this.step.set('identity');
      return;
    }
    const ok =
      this.step() === 'create'
        ? await this.club.createPassword(this.member, value.password, value.confirm)
        : await this.club.login(this.member, value.password);
    if (ok) {
      await this.router.navigateByUrl('/map');
    }
  }
}
