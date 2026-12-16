import { inject, Component, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HomepageService } from '../../shared/services/homepage.service';
import { TemplatePage } from '../template-page';

/** Displays saved homepage sections without template sample content. */
@Component({
 selector: 'app-home', standalone: false,
 templateUrl: './home.component.html', styleUrl: './home.component.css',
 changeDetection: ChangeDetectionStrategy.OnPush, preserveWhitespaces: true,
})
export class HomeComponent extends TemplatePage {
 readonly homepage = toSignal(inject(HomepageService).read(), { initialValue: null });
 protected override readonly pageTitle = 'Mantara';
}
