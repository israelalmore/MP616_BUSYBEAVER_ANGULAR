import { Component, input, output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Label } from '../../atoms/label/label';
import { LoginCredentials } from '../../models/login-credentials';

@Component({
  imports: [FormsModule, Label],
  selector: 'app-login-form',
  styleUrl: './login-form.css',
  templateUrl: './login-form.html',
})
export class LoginForm {
  readonly credentials = input<LoginCredentials>(new LoginCredentials());
  readonly isSubmitting = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly submitted = output<LoginCredentials>();

  protected submit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.submitted.emit(this.credentials());
  }
}
