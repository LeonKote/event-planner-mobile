import { Event, Notification, User, EventParticipant } from './types';

export const currentUser: User = {
  id: '1',
  name: 'Александра Перышкина',
  role: 'Сотрудник ЦАИ',
  avatar: 'https://i.pravatar.cc/150?img=47'
};

const commonDetails = {
  description: "Во время мероприятия сотрудники общаются со студентами, отвечают на вопросы о технологиях, стажировках и работе в компании, а также рассказывают о проектах и направлениях разработки в UDV Group. Участие в «Вселенной ИРИТ-РтФ» помогает установить контакт со студентами, заинтересовать их деятельностью компании и привлечь будущих стажёров и сотрудников.",
  tags: ['Карьера', 'Стажировки'],
  maxAttendees: 50,
  organizersList: [
    { id: 'o1', name: 'Иван Иванов', avatar: 'https://i.pravatar.cc/150?img=11', role: 'Организатор' },
    { id: 'o2', name: 'Анна Миронова', avatar: 'https://i.pravatar.cc/150?img=44', role: 'Редактор' },
    { id: 'o3', name: 'Елена Смирнова', avatar: 'https://i.pravatar.cc/150?img=5', role: 'Помощник' },
    { id: 'o4', name: 'Петр Петров', avatar: 'https://i.pravatar.cc/150?img=12', role: 'Наблюдатель' },
  ] as EventParticipant[],
  attendeesList: [
    { id: 'a1', name: 'Александра Шейхлисла...', avatar: 'https://i.pravatar.cc/150?img=32', status: 'Зарегистрирован' },
    { id: 'a2', name: 'Дмитрий Соколов', avatar: 'https://i.pravatar.cc/150?img=33', status: 'Зарегистрирован' },
    { id: 'a3', name: 'Мария Кузнецова', avatar: 'https://i.pravatar.cc/150?img=34', status: 'Зарегистрирован' },
    { id: 'a4', name: 'Алексей Попов', avatar: 'https://i.pravatar.cc/150?img=35', status: 'Зарегистрирован' },
  ],
  media: [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1551818255-e6e10975bc17?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1523580494112-071dcb849a1d?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1528605105345-5344ea20e269?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=80',
  ],
  documents: [
    { id: 'd1', name: 'Аналитика', type: 'miro' as const },
    { id: 'd2', name: 'Смета_вселеннаявыаываыав.docx', type: 'word' as const },
    { id: 'd3', name: 'Презентация_Безопасность', type: 'powerpoint' as const },
    { id: 'd4', name: 'Смета_вселеннаявыаываыав.docx', type: 'figma' as const },
  ],
  notes: []
};

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const nextWeek = new Date(today);
nextWeek.setDate(today.getDate() + 7);

const formatDate = (date: Date, time: string) => {
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  return `${date.getDate()} ${months[date.getMonth()]}, ${time}`;
};

export const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Новые направления инфобезопасности 2025 года',
    type: 'Спецкурс',
    userRole: 'Наблюдатель',
    date: formatDate(today, '17:00'),
    dateISO: today.toISOString(),
    location: 'ул. Мира, 32 / Коворкинг',
    completedTasks: 5,
    totalTasks: 43,
    attendees: [
      'https://i.pravatar.cc/150?img=1',
      'https://i.pravatar.cc/150?img=2',
      'https://i.pravatar.cc/150?img=3',
      'https://i.pravatar.cc/150?img=4'
    ],
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=100&q=80',
    ...commonDetails
  },
  {
    id: '2',
    title: 'Вебинар "UX-дизайн"',
    type: 'Лекция',
    userRole: 'Редактор',
    date: formatDate(tomorrow, '18:00'),
    dateISO: tomorrow.toISOString(),
    location: 'Google Meet',
    completedTasks: 12,
    totalTasks: 20,
    attendees: [
      'https://i.pravatar.cc/150?img=5',
      'https://i.pravatar.cc/150?img=6'
    ],
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=100&q=80',
    ...commonDetails
  },
  {
    id: '6',
    title: 'Лекция по архитектуре',
    type: 'Лекция',
    userRole: 'Помощник',
    date: formatDate(today, '12:00'),
    dateISO: today.toISOString(),
    location: 'Zoom',
    completedTasks: 2,
    totalTasks: 10,
    attendees: [
      'https://i.pravatar.cc/150?img=7',
      'https://i.pravatar.cc/150?img=8'
    ],
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=100&q=80',
    ...commonDetails
  }
];

export const mockMyEvents: Event[] = [
  {
    id: '3',
    title: 'Мастер-класс по React',
    type: 'Лекция',
    userRole: 'Организатор',
    date: formatDate(nextWeek, '17:00'),
    dateISO: nextWeek.toISOString(),
    location: 'Аудитория 101',
    completedTasks: 5,
    totalTasks: 43,
    attendees: [
      'https://i.pravatar.cc/150?img=1',
      'https://i.pravatar.cc/150?img=2',
      'https://i.pravatar.cc/150?img=3',
      'https://i.pravatar.cc/150?img=4'
    ],
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=100&q=80',
    ...commonDetails
  },
  {
    id: '4',
    title: 'Встреча с выпускниками',
    type: 'Карьерное мероприятие',
    userRole: 'Помощник',
    date: formatDate(nextWeek, '18:30'),
    dateISO: nextWeek.toISOString(),
    location: 'Главный корпус',
    completedTasks: 10,
    totalTasks: 15,
    attendees: [
      'https://i.pravatar.cc/150?img=5',
      'https://i.pravatar.cc/150?img=6',
      'https://i.pravatar.cc/150?img=7'
    ],
    image: 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=100&q=80',
    ...commonDetails
  },
  {
    id: '5',
    title: 'Введение в DevOps',
    type: 'ПП',
    userRole: 'Редактор',
    date: formatDate(nextWeek, '19:00'),
    dateISO: nextWeek.toISOString(),
    location: 'Zoom',
    completedTasks: 20,
    totalTasks: 20,
    attendees: [
      'https://i.pravatar.cc/150?img=8',
      'https://i.pravatar.cc/150?img=9'
    ],
    image: 'https://images.unsplash.com/photo-1551818255-e6e10975bc17?auto=format&fit=crop&w=100&q=80',
    ...commonDetails
  }
];

export const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Обновление платформы',
    description: 'Платформа будет недоступна 27 апреля с 18:00 до 21:00',
    time: '14 мин назад',
    isNew: true,
    type: 'alert'
  },
  {
    id: '2',
    title: 'У вас новая задача',
    description: 'Новая задача "Пригласить знакомых" до 13 ноября',
    time: '14 мин назад',
    isNew: true,
    type: 'task',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=50&q=80'
  },
  {
    id: '3',
    title: 'У вас новая задача',
    description: 'Новая задача "Пригласить знакомых" до 13 ноября',
    time: '14 мин назад',
    isNew: false,
    type: 'task',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=50&q=80'
  },
  {
    id: '4',
    title: 'У вас новая задача',
    description: 'Новая задача "Пригласить знакомых" до 13 ноября',
    time: '14 мин назад',
    isNew: false,
    type: 'task',
    image: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=50&q=80'
  },
  {
    id: '5',
    title: 'У вас новая задача',
    description: 'Новая задача "Пригласить знакомых" до 13 ноября',
    time: '14 мин назад',
    isNew: false,
    type: 'task',
    image: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=50&q=80'
  }
];
