import { Component, signal } from '@angular/core';
import { IconsModule } from '../../../../shared/ui/icons.module';

interface CampusBuilding {
  name: string;
  category: string;
  info: string;
}

const BUILDINGS: CampusBuilding[] = [
  {
    name: 'Pesado 1',
    category: 'Talleres y Laboratorios',
    info: 'Edificio de talleres y laboratorios pesados en el sector norponiente del campus. Equipado para prácticas industriales, manufactura y procesos técnicos.',
  },
  {
    name: 'Pesado 3',
    category: 'Talleres y Laboratorios',
    info: 'Nave de talleres y laboratorios especializados ubicada en la zona norte central del campus, entre Pesado 1 y los edificios docentes.',
  },
  {
    name: 'Edificio Docente D',
    category: 'Académico',
    info: 'Edificio de aulas, laboratorios de cómputo y cubículos de profesores en el sector nororiente del campus.',
  },
  {
    name: 'Edificio Docente A',
    category: 'Académico',
    info: 'Unidad académica con salones de clase, salas audiovisuales y oficinas de coordinación de carrera en el ala poniente.',
  },
  {
    name: 'Edificio Docente B',
    category: 'Académico',
    info: 'Edificio académico paralelo al Docente A, destinado a aulas teóricas, tutorías y atención estudiantil.',
  },
  {
    name: 'Vinculación',
    category: 'Institucional y Negocios',
    info: 'Edificio de Vinculación y extensión universitaria: gestión de estadías profesionales, bolsa de trabajo, educación continua y atención al sector productivo.',
  },
  {
    name: 'Rectoría',
    category: 'Administrativo',
    info: 'Sede administrativa principal de la Universidad Tecnológica de Torreón. Alberga la oficina de Rectoría, direcciones académicas, finanzas y servicios escolares.',
  },
  {
    name: 'Edificio Docente C',
    category: 'Académico',
    info: 'Edificio académico ubicado al oriente de Rectoría, con aulas multimedia y cubículos docentes.',
  },
  {
    name: 'CADI',
    category: 'Idiomas y Formación',
    info: 'Centro de Autoaprendizaje de Idiomas (CADI). Espacio dedicado a la enseñanza y certificación de lenguas extranjeras para la comunidad universitaria.',
  },
  {
    name: 'Pesado 2',
    category: 'Talleres y Laboratorios',
    info: 'Taller pesado en el sector surponiente del campus, enfocado en prácticas de ingeniería, mantenimiento y equipamiento técnico.',
  },
  {
    name: 'Poliforum',
    category: 'Deporte y Eventos',
    info: 'Cancha techada multifuncional con gradas alrededor y superficie verde, ubicada entre Pesado 2 y Biblioteca. Espacio utilizado para actividades deportivas, eventos institucionales y ceremonias.',
  },
  {
    name: 'Biblioteca',
    category: 'Servicios Académicos',
    info: 'Centro de Información y Biblioteca de la UTT. Cuenta con acervo bibliográfico físico y digital, salas de lectura grupal y equipos de consulta.',
  },
  {
    name: 'Cafetería',
    category: 'Servicios Estudiantiles',
    info: 'Área de cafetería y comedor estudiantil ubicada a un costado de la Biblioteca y cerca del edificio CADI.',
  },
  {
    name: 'Pesado 4',
    category: 'Talleres y Laboratorios',
    info: 'Edificio de talleres pesados en el costado suroriente del campus, paralelo a la vialidad Universidad.',
  },
  {
    name: 'Gimnasio / Edificio Sur',
    category: 'Instalaciones Generales',
    info: 'Instalación ubicada en el extremo sur del campus junto a la cancha deportiva (identificada con la etiqueta general del campus).',
  },
  {
    name: 'Cancha Deportiva',
    category: 'Deporte y Recreación',
    info: 'Área deportiva al aire libre en la zona sur del campus para actividades físicas, torneos internos y recreación estudiantil.',
  },
];

@Component({
  selector: 'app-campus-map',
  imports: [IconsModule],
  templateUrl: './campus-map.component.html',
})
export class CampusMapComponent {
  readonly buildings = BUILDINGS;
  readonly selected = signal<CampusBuilding | null>(null);

  isActive(name: string): boolean {
    return this.selected()?.name === name;
  }

  select(name: string): void {
    const building = this.buildings.find((item) => item.name === name);
    if (building) {
      this.selected.set(building);
    }
  }

  onKey(event: KeyboardEvent, name: string): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(name);
    }
  }

  onSelectChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (!value) {
      this.selected.set(null);
      return;
    }

    this.select(value);
  }
}
