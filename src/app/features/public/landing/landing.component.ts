import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';
import { CampusMapComponent } from './campus-map/campus-map.component';

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-landing',
  imports: [RouterLink, BrandComponent, IconsModule, CampusMapComponent],
  templateUrl: './landing.component.html',
})
export class LandingComponent {
  readonly auth = inject(AuthService);
  readonly openFaq = signal(0);

  readonly faqs: FaqItem[] = [
    {
      question: '¿Quién puede usar UTT Connect?',
      answer:
        'Estudiantes, docentes, directivos y gestores con una cuenta institucional activa @utt.edu.mx.',
    },
    {
      question: '¿Los avisos son oficiales?',
      answer:
        'Sí. Cada publicación muestra el departamento responsable y el nombre del gestor que la emitió.',
    },
    {
      question: '¿Cómo contacto a un departamento?',
      answer:
        'Desde cualquier aviso puedes abrir un chat privado y adjuntar documentos de hasta 10 MB.',
    },
    {
      question: '¿Cómo se protegen mis datos?',
      answer:
        'Se limita el acceso a dos sesiones activas y se registra la actividad de inicio de sesión para auditoría.',
    },
  ];

  toggleFaq(index: number): void {
    this.openFaq.set(this.openFaq() === index ? -1 : index);
  }
}
