import { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Calendar as CalendarIcon, Search } from 'lucide-react';
import { Category, dictionaryService } from '../services/dictionary';
import { User } from '../services/user';
import { getAvatarUrl } from '../utils/avatar';
import { getEventTypeColor } from '../utils/colors';
import styles from './FilterModal.module.css';

export interface FilterData {
  Categories?: string[];
  Types?: string[];
  VenueFormat?: string;
  Organizators?: string[];
  Start?: string;
  End?: string;
}

interface FilterModalProps {
  initialFormat?: string | null;
  initialTypes?: string[];
  initialTags?: string[];
  initialOrganizers?: string[];
  initialDate?: string | null;
  onClose: () => void;
  onApply: (count: number, filters: FilterData, rawState: { format: string | null, types: string[], tags: string[], organizers: string[], date: string | null }) => void;
}

type View = 'main' | 'tags' | 'organizers';

export default function FilterModal({ onClose, onApply, initialFormat, initialTypes, initialTags, initialOrganizers, initialDate }: FilterModalProps) {
  const [view, setView] = useState<View>('main');
  const [selectedFormat, setSelectedFormat] = useState<string | null>(initialFormat || null);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(initialTypes || []);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTags || []);
  const [selectedOrganizers, setSelectedOrganizers] = useState<string[]>(initialOrganizers || []);
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate || null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [organizers, setOrganizers] = useState<User[]>([]);
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [pickerMonth, setPickerMonth] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, orgs] = await Promise.all([
          dictionaryService.getCategories(),
          dictionaryService.getOrganizers()
        ]);
        setCategories(cats);
        setOrganizers(orgs);
      } catch (e) {
        console.error('Failed to fetch filter data', e);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const updateMatchCount = async () => {
      const formatMap: Record<string, string> = { 'Очный': 'InPerson', 'Онлайн': 'Online', 'Гибридный': 'Hybrid' };
      const typesMap: Record<string, string> = {
        'Хакатон': 'Hackathon', 'Лекция': 'Lecture', 'ПП': 'PP',
        'Спецкурс': 'SpecialCourse', 'Практика': 'Practice', 'Карьерное мероприятие': 'CareerEvent'
      };
      
      try {
        import('../services/events').then(async ({ eventsService }) => {
          let Start, End;
          if (selectedDate) {
            Start = `${selectedDate}T00:00:00Z`;
            const [y, m, d] = selectedDate.split('-');
            const nextY = parseInt(y, 10) + 1;
            End = `${nextY}-${m}-${d}T00:00:00Z`;
          }

          const events = await eventsService.getEvents({
            Categories: selectedTags.length > 0 ? selectedTags : undefined,
            Types: selectedTypes.length > 0 ? selectedTypes.map(t => typesMap[t] || t) : undefined,
            VenueFormat: selectedFormat ? formatMap[selectedFormat] : undefined,
            Organizators: selectedOrganizers.length > 0 ? selectedOrganizers : undefined,
            Start,
            End
          });
          setMatchCount(events.length);
        });
      } catch (e) {
        console.error('Failed to fetch match count', e);
      }
    };
    updateMatchCount();
  }, [selectedFormat, selectedTypes, selectedTags, selectedOrganizers, selectedDate]);

  const toggleFormat = (format: string) => setSelectedFormat(prev => prev === format ? null : format);
  const toggleType = (type: string) => setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  const toggleTag = (tag: string) => setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  const toggleOrganizer = (org: string) => setSelectedOrganizers(prev => prev.includes(org) ? prev.filter(o => o !== org) : [...prev, org]);

  const activeCount = (selectedFormat ? 1 : 0) + selectedTypes.length + selectedTags.length + selectedOrganizers.length + (selectedDate ? 1 : 0);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const daysInPickerMonth = getDaysInMonth(pickerMonth.getFullYear(), pickerMonth.getMonth());
  const firstDay = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), 1).getDay();
  const startingDay = firstDay === 0 ? 6 : firstDay - 1;

  const handleDateSelect = (day: number) => {
    const d = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), day);
    // Adjust to local ISO string (YYYY-MM-DD)
    const offset = d.getTimezoneOffset();
    d.setMinutes(d.getMinutes() - offset);
    setSelectedDate(d.toISOString().split('T')[0]);
    setIsDatePickerOpen(false);
  };

  if (view === 'tags') {
    return (
      <div className={styles.overlay}>
        <div className={styles.modal}>
          <div className={styles.dragHandle}></div>
          <div className={styles.header}>
            <button onClick={() => setView('main')} className={styles.iconBtn}><ChevronLeft size={24} /></button>
            <h2 className={styles.title}>Теги</h2>
            <div style={{ width: 24 }}></div>
          </div>
          <div className={styles.list}>
            {categories.map(cat => (
              <div key={cat.id} className={styles.listItem} onClick={() => toggleTag(cat.name)}>
                <span>{cat.name}</span>
                <div className={`${styles.checkbox} ${selectedTags.includes(cat.name) ? styles.checked : ''}`}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'organizers') {
    return (
      <div className={styles.overlay}>
        <div className={styles.modal}>
          <div className={styles.dragHandle}></div>
          <div className={styles.header}>
            <button onClick={() => setView('main')} className={styles.iconBtn}><ChevronLeft size={24} /></button>
            <h2 className={styles.title}>Организаторы</h2>
            <div style={{ width: 24 }}></div>
          </div>
          <div className={styles.searchBar}>
            <Search size={20} className={styles.searchIcon} />
            <input type="text" placeholder="Поиск..." className={styles.searchInput} />
          </div>
          <div className={styles.list}>
            {organizers.map((org) => {
              const fullName = `${org.firstName || ''} ${org.lastName || ''}`.trim();
              return (
                <div key={org.id} className={styles.listItem} onClick={() => toggleOrganizer(org.id)}>
                  <div className={styles.orgInfo}>
                    <img src={getAvatarUrl(org.avatarUrl, org.firstName, org.lastName)} alt="" className={styles.orgAvatar} />
                    <span>{fullName}</span>
                  </div>
                  <div className={`${styles.checkbox} ${selectedOrganizers.includes(org.id) ? styles.checked : ''}`}></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.dragHandle}></div>
        <div className={styles.header}>
          <div style={{ width: 24 }}></div>
          <h2 className={styles.title}>Фильтры</h2>
          <button onClick={onClose} className={styles.iconBtn}><X size={24} /></button>
        </div>

        <div className={styles.content}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Дата</h3>
            <div style={{ position: 'relative' }}>
              <div 
                className={styles.dateInput} 
                onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                style={{ cursor: 'pointer' }}
              >
                <CalendarIcon size={20} color="#8E9299" />
                <span>{selectedDate ? new Date(selectedDate).toLocaleDateString('ru-RU') : 'Дата'}</span>
                {selectedDate && (
                  <X 
                    size={16} 
                    color="#8E9299" 
                    style={{ marginLeft: 'auto', cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDate(null);
                    }} 
                  />
                )}
              </div>
              
              {isDatePickerOpen && (
                <div className={styles.datePickerPopup}>
                  <div className={styles.datePickerHeader}>
                    <button onClick={() => setPickerMonth(new Date(pickerMonth.getFullYear(), pickerMonth.getMonth() - 1, 1))} className={styles.iconBtn}>
                      <ChevronLeft size={20}/>
                    </button>
                    <span className={styles.datePickerMonthText}>
                      {pickerMonth.toLocaleString('ru-RU', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={() => setPickerMonth(new Date(pickerMonth.getFullYear(), pickerMonth.getMonth() + 1, 1))} className={styles.iconBtn}>
                      <ChevronRight size={20}/>
                    </button>
                  </div>
                  <div className={styles.datePickerGrid}>
                    {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map(day => (
                      <div key={day} className={styles.datePickerDayName}>{day}</div>
                    ))}
                    {Array.from({ length: startingDay }).map((_, i) => (
                      <div key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: daysInPickerMonth }).map((_, i) => {
                      const d = i + 1;
                      const dateStr = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), d);
                      const offset = dateStr.getTimezoneOffset();
                      dateStr.setMinutes(dateStr.getMinutes() - offset);
                      const isoDate = dateStr.toISOString().split('T')[0];
                      const isSelected = isoDate === selectedDate;
                      return (
                        <div 
                          key={d} 
                          className={`${styles.datePickerDay} ${isSelected ? styles.datePickerDaySelected : ''}`}
                          onClick={() => handleDateSelect(d)}
                        >
                          {d}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Формат</h3>
            <div className={styles.formatList}>
              {['Очный', 'Гибридный', 'Онлайн'].map(format => (
                <div key={format} className={styles.formatItem} onClick={() => toggleFormat(format)}>
                  <span>{format}</span>
                  <div className={`${styles.checkbox} ${selectedFormat === format ? styles.checked : ''}`}></div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Тип</h3>
            <div className={styles.typeGrid}>
              {['Хакатон', 'Лекция', 'ПП', 'Спецкурс', 'Практика', 'Карьерное мероприятие'].map(type => {
                const isSelected = selectedTypes.includes(type);
                const color = getEventTypeColor(type);
                return (
                  <button 
                    key={type} 
                    className={styles.typeChip}
                    style={{
                      backgroundColor: isSelected ? color : '#F5F7F9',
                      color: isSelected ? 'white' : '#5F6368',
                      border: 'none'
                    }}
                    onClick={() => toggleType(type)}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.navItem} onClick={() => setView('tags')}>
              <span className={styles.navItemTitle}>Теги</span>
              <div className={styles.navItemRight}>
                {selectedTags.length > 0 && <div className={styles.badge}>{selectedTags.length}</div>}
                <ChevronRight size={20} color="#8E9299" />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.navItem} onClick={() => setView('organizers')}>
              <span className={styles.navItemTitle}>Организатор</span>
              <div className={styles.navItemRight}>
                {selectedOrganizers.length > 0 && <div className={styles.badge}>{selectedOrganizers.length}</div>}
                <ChevronRight size={20} color="#8E9299" />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button 
            className={`${styles.applyBtn} ${styles.applyBtnActive}`}
            onClick={() => {
              const formatMap: Record<string, string> = { 'Очный': 'InPerson', 'Онлайн': 'Online', 'Гибридный': 'Hybrid' };
              const typesMap: Record<string, string> = {
                'Хакатон': 'Hackathon', 'Лекция': 'Lecture', 'ПП': 'PP',
                'Спецкурс': 'SpecialCourse', 'Практика': 'Practice', 'Карьерное мероприятие': 'CareerEvent'
              };
              let Start, End;
              if (selectedDate) {
                Start = `${selectedDate}T00:00:00Z`;
                const [y, m, d] = selectedDate.split('-');
                const nextY = parseInt(y, 10) + 1;
                End = `${nextY}-${m}-${d}T00:00:00Z`;
              }

              const filters: FilterData = {
                Categories: selectedTags.length > 0 ? selectedTags : undefined,
                Types: selectedTypes.length > 0 ? selectedTypes.map(t => typesMap[t] || t) : undefined,
                VenueFormat: selectedFormat ? formatMap[selectedFormat] : undefined,
                Organizators: selectedOrganizers.length > 0 ? selectedOrganizers : undefined,
                Start,
                End
              };
              onApply(activeCount, filters, {
                format: selectedFormat,
                types: selectedTypes,
                tags: selectedTags,
                organizers: selectedOrganizers,
                date: selectedDate
              });
            }}
          >
            Показать {matchCount !== null ? `(${matchCount})` : activeCount > 0 ? `(${activeCount})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
