import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { describeAllowedEmailDomains } from '../../core/utils/email-domain.util';

interface Feature {
  icon: 'bell' | 'chat' | 'profile';
  title: string;
  description: string;
  status: string;
  available: boolean;
}

interface Step {
  number: string;
  title: string;
  description: string;
}

interface Faq {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly emailDomains = describeAllowedEmailDomains(environment.allowedEmailDomains);
  protected readonly ttlMinutes = environment.magicLinkTtlMinutes;

  protected readonly features: Feature[] = [
    {
      icon: 'bell',
      title: 'Avisos oficiales',
      description:
        'Convocatorias, fechas y comunicados de la universidad reunidos en un solo muro, sin perder nada entre grupos.',
      status: 'Próximamente',
      available: false,
    },
    {
      icon: 'chat',
      title: 'Conversaciones',
      description:
        'Canales por carrera y materia para resolver dudas, compartir apuntes y coordinar proyectos con tu comunidad.',
      status: 'Próximamente',
      available: false,
    },
    {
      icon: 'profile',
      title: 'Perfil institucional',
      description:
        'Tu identidad universitaria verificada con el correo de la UTT, con roles y permisos según tu comunidad.',
      status: 'Disponible',
      available: true,
    },
  ];

  protected readonly steps: Step[] = [
    {
      number: '01',
      title: 'Escribe tu correo institucional',
      description: `Usa tu cuenta ${this.emailDomains}. No necesitas crear otra contraseña.`,
    },
    {
      number: '02',
      title: 'Abre el enlace mágico',
      description: `Te enviamos un enlace personal que vence en ${this.ttlMinutes} minutos. Ábrelo desde este mismo dispositivo.`,
    },
    {
      number: '03',
      title: 'Listo, ya estás dentro',
      description:
        'Tu sesión queda protegida con un token temporal. Puedes consultar tu perfil y cerrar sesión cuando quieras.',
    },
  ];

  protected readonly faqs: Faq[] = [
    {
      question: '¿Necesito una contraseña para entrar?',
      answer:
        'No. UTT Connect usa enlaces mágicos: escribes tu correo institucional y recibes un enlace único para iniciar sesión. Así reducimos el riesgo de contraseñas débiles o reutilizadas.',
    },
    {
      question: '¿Qué correos puedo usar?',
      answer: `Solo correos institucionales con dominio ${this.emailDomains}. El backend rechaza cualquier otra cuenta para mantener la comunidad verificada.`,
    },
    {
      question: 'No me llegó el enlace, ¿qué hago?',
      answer:
        'Revisa la carpeta de spam o correo no deseado y confirma que escribiste bien tu correo. Espera un minuto antes de solicitar otro enlace; por seguridad hay un límite de intentos.',
    },
    {
      question: '¿Por qué solo puedo tener dos sesiones activas?',
      answer:
        'Para proteger tu cuenta, el sistema permite como máximo dos sesiones simultáneas. Si intentas abrir una tercera, deberás cerrar sesión en otro dispositivo primero.',
    },
    {
      question: '¿Qué pasa si mi enlace expira?',
      answer:
        'Los enlaces vencen a los 15 minutos por seguridad. Vuelve a la pantalla de inicio de sesión y solicita uno nuevo; el anterior deja de funcionar.',
    },
  ];
}
