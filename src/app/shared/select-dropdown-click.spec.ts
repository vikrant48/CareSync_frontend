import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SelectDropdownComponent } from './select-dropdown.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, SelectDropdownComponent],
  template: `<form [formGroup]="form">
    <app-select-dropdown label="Gender" [options]="genders" placeholder="Select gender" formControlName="gender">
    </app-select-dropdown>
  </form>`,
})
class HostComponent {
  genders = ['MALE', 'FEMALE', 'OTHER'];
  form = new FormGroup({ gender: new FormControl('') });
}

/**
 * Regression: a real mouse click is mousedown -> (change detection) -> mouseup -> click.
 * If the option elements are re-created during that change detection, the click is lost.
 * (Moved from the register page, which no longer asks for gender.)
 */
describe('SelectDropdown: selection with a real click sequence', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
  });

  it('keeps the pressed option in the DOM and selects it', () => {
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();

    const host = fixture.nativeElement.querySelector('app-select-dropdown') as HTMLElement;
    const trigger = host.querySelector('button') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const pressed = Array.from(host.querySelectorAll('[role="option"]') as NodeListOf<HTMLElement>)
      .find((o) => /female/i.test(o.textContent || ''))!;
    expect(pressed).withContext('option rendered').toBeTruthy();

    pressed.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    fixture.detectChanges(); // what Angular does after the mousedown listener runs
    expect(pressed.isConnected).withContext('option element survives change detection').toBeTrue();

    pressed.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
    pressed.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.form.get('gender')?.value).toBe('FEMALE');
    expect(trigger.textContent?.toLowerCase()).toContain('female');
    fixture.nativeElement.remove();
  });
});
