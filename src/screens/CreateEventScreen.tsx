import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar as CalendarIcon, MapPin, ChevronRight, Plus, Image as ImageIcon, Search, Trash2, ArrowLeft, ChevronLeft, ChevronRight as ChevronRightIcon } from 'lucide-react';
import { pickImage } from '../utils/filePicker';
import styles from './CreateEventScreen.module.css';
import { eventsService } from '../services/events';
import { userService, User } from '../services/user';
import { getEventTypeColor } from '../utils/colors';

interface CreateEventScreenProps {
  onClose: () => void;
  onEventCreated?: (id: string) => void;
}

const EVENT_TYPES = ['Хакатон', 'Лекция', 'ПП', 'Спецкурс', 'Практика', 'Карьерное мероприятие'];

const COLORS = [
  "#C2298A", "#A1309D", "#7A0CA8", "#512DA8", "#303F9F", "#1976D2",
  "#0097A7", "#00796B", "#388E3C", "#F57C00", "#E64A19", "#5D4037"
];

const typesMap: Record<string, string> = {
  'Хакатон': 'Hackathon', 'Лекция': 'Lecture', 'ПП': 'PP',
  'Спецкурс': 'SpecialCourse', 'Практика': 'Practice', 'Карьерное мероприятие': 'CareerEvent'
};

const formatMap: Record<string, string> = {
  'Очно': 'InPerson', 'Онлайн': 'Online', 'Гибрид': 'Hybrid'
};

export default function CreateEventScreen({ onClose, onEventCreated }: CreateEventScreenProps) {
  const [view, setView] = useState<'main' | 'tags' | 'participants'>('main');

  const [title, setTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [time, setTime] = useState('12:00');
  const [hasTime, setHasTime] = useState(false);
  const [hasEndDate, setHasEndDate] = useState(false);
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  
  const [locationType, setLocationType] = useState<'Очно' | 'Онлайн' | 'Гибрид'>('Очно');
  const [address, setAddress] = useState('');
  const [auditorium, setAuditorium] = useState('');
  const [showAuditoriumField, setShowAuditoriumField] = useState(false);
  const [selectedEventTypes, setSelectedEventTypes] = useState<string[]>(['Хакатон']);
  
  const [selectedParticipants, setSelectedParticipants] = useState<User[]>([]);
  const [participantsList, setParticipantsList] = useState<User[]>([]);
  const [participantsSearch, setParticipantsSearch] = useState('');
  const [participantsOffset, setParticipantsOffset] = useState(0);
  const [hasMoreParticipants, setHasMoreParticipants] = useState(true);

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [description, setDescription] = useState('');
  
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch initial categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await eventsService.getCategories();
        setAvailableTags(categories);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (view !== 'participants') return;
    const fetchParticipants = async () => {
      try {
        const data = await userService.getUsersList(participantsSearch, 0, 5);
        setParticipantsList(data);
        setParticipantsOffset(5);
        setHasMoreParticipants(data.length === 5);
      } catch (e) {
        console.error(e);
      }
    };
    const delayDebounceFn = setTimeout(() => {
      fetchParticipants();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [view, participantsSearch]);

  const loadMoreParticipants = async () => {
    if (!hasMoreParticipants) return;
    try {
      const data = await userService.getUsersList(participantsSearch, participantsOffset, 5);
      setParticipantsList(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const newUsers = data.filter(p => !existingIds.has(p.id));
        return [...prev, ...newUsers];
      });
      setParticipantsOffset(prev => prev + 5);
      setHasMoreParticipants(data.length === 5);
    } catch (e) {
      console.error(e);
    }
  };

  // Date picker state
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setIsEndDatePickerOpen] = useState(false);
  const [pickerMonth, setPickerMonth] = useState(new Date());

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const addNewTag = () => {
    const trimmed = newTagInput.trim();
    if (trimmed && !availableTags.includes(trimmed)) {
      setAvailableTags(prev => [trimmed, ...prev]);
      if (!selectedTags.includes(trimmed)) {
        setSelectedTags(prev => [...prev, trimmed]);
      }
      setNewTagInput('');
    }
  };

  const toggleParticipant = (user: User) => {
    setSelectedParticipants(prev => 
      prev.some(p => p.id === user.id) 
        ? prev.filter(p => p.id !== user.id) 
        : [...prev, user]
    );
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  
  const renderDatePicker = (onSelect: (date: string) => void, selected: string | null) => {
    const daysInMonth = getDaysInMonth(pickerMonth.getFullYear(), pickerMonth.getMonth());
    const firstDay = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), 1).getDay();
    const startingDay = firstDay === 0 ? 6 : firstDay - 1;

    return (
      <div className={styles.datePickerPopup}>
        <div className={styles.datePickerHeader}>
          <button onClick={() => setPickerMonth(new Date(pickerMonth.getFullYear(), pickerMonth.getMonth() - 1, 1))} className={styles.iconBtn}>
            <ChevronLeft size={20} color="#000" />
          </button>
          <span className={styles.datePickerMonthText}>
            {pickerMonth.toLocaleString('ru-RU', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => setPickerMonth(new Date(pickerMonth.getFullYear(), pickerMonth.getMonth() + 1, 1))} className={styles.iconBtn}>
            <ChevronRightIcon size={20} color="#000" />
          </button>
        </div>
        <div className={styles.datePickerGrid}>
          {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map(day => (
            <div key={day} className={styles.datePickerDayName}>{day}</div>
          ))}
          {Array.from({ length: startingDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = i + 1;
            const curDate = new Date(pickerMonth.getFullYear(), pickerMonth.getMonth(), d);
            const offset = curDate.getTimezoneOffset();
            curDate.setMinutes(curDate.getMinutes() - offset);
            const isoDate = curDate.toISOString().split('T')[0];
            const isSelected = isoDate === selected;
            return (
              <div 
                key={d} 
                className={`${styles.datePickerDay} ${isSelected ? styles.datePickerDaySelected : ''}`}
                onClick={() => onSelect(isoDate)}
              >
                {d}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const handleCoverPick = async () => {
    const file = await pickImage();
    if (file) {
      setCoverFile(file);
      setCoverImage(URL.createObjectURL(file));
    }
  };

  const handleCreate = async () => {
    if (!title || !selectedDate || selectedEventTypes.length === 0) {
      alert('Пожалуйста, заполните обязательные поля');
      return;
    }

    setIsSubmitting(true);
    try {
      const dateTimeStr = hasTime ? `${selectedDate}T${time}:00Z` : `${selectedDate}T00:00:00Z`;
      let endDateTimeStr;

      if (hasEndDate && selectedEndDate) {
        endDateTimeStr = hasTime ? `${selectedEndDate}T${time}:00Z` : `${selectedEndDate}T00:00:00Z`;
      } else {
        // +1 day
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + 1);
        const offset = d.getTimezoneOffset();
        d.setMinutes(d.getMinutes() - offset);
        const nextDay = d.toISOString().split('T')[0];
        endDateTimeStr = hasTime ? `${nextDay}T${time}:00Z` : `${nextDay}T00:00:00Z`;
      }

      const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      
      // Default to Hackathon value if map fails
      const mappedTypes = selectedEventTypes.map(t => typesMap[t] || 'Hackathon');

      const createdEvent = await eventsService.createEvent({
        name: title,
        description: description,
        startDate: dateTimeStr,
        endDate: endDateTimeStr,
        location: address || 'Дистанционно',
        venueFormat: formatMap[locationType] || 'InPerson',
        categories: selectedTags,
        types: mappedTypes,
        color: randomColor,
        auditorium: showAuditoriumField ? auditorium : undefined,
        participants: selectedParticipants.map(user => ({ userId: user.id, role: 'Observer' }))
      });

      if (coverFile) {
        try {
          await eventsService.uploadEventAvatar(createdEvent.id, coverFile);
        } catch (uploadError) {
          console.error('Failed to upload cover image', uploadError);
          // Optional: handle avatar upload error gracefully without breaking event creation flow
        }
      }

      if (onEventCreated) {
        onEventCreated(createdEvent.id);
      } else {
        onClose();
      }
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Ошибка при создании мероприятия');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <h1 className={styles.title}>Новое мероприятие</h1>
        <button onClick={onClose} className={styles.iconBtn}><X size={24} color="#fff" /></button>
      </div>

      <div className={styles.formContainer}>
        {/* Cover Image */}
        <div className={styles.coverUpload}>
          {coverImage ? (
            <div className={styles.coverWrapper}>
              <img src={coverImage} alt="Cover" className={styles.coverPreview} />
              <button 
                className={styles.deleteCover} 
                onClick={() => {
                  setCoverImage(null);
                  setCoverFile(null);
                }}
              >
                <Trash2 size={16} color="#E24A25" />
              </button>
            </div>
          ) : (
            <div className={styles.uploadPlaceholder} onClick={handleCoverPick}>
              <ImageIcon size={32} color="#8E9299" />
              <span className={styles.uploadBtn}>Выбрать обложку</span>
            </div>
          )}
          <div className={styles.helperText}>Рекомендуемый размер - 544x213 пикселей.</div>
        </div>

        {/* Title */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>Название <span className={styles.required}>*</span></label>
          <input 
            type="text" 
            placeholder="Название" 
            className={styles.input} 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Date and Time */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>Дата и время <span className={styles.required}>*</span></label>
          <div className={styles.row}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input 
                type="text"
                readOnly
                placeholder="Дата начала"
                className={styles.input} 
                onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                style={{ cursor: 'pointer', width: '100%' }}
                value={selectedDate ? new Date(selectedDate).toLocaleDateString('ru-RU') : ''}
              />
              {isDatePickerOpen && renderDatePicker((d) => {
                setSelectedDate(d);
                setIsDatePickerOpen(false);
              }, selectedDate)}
            </div>
            
            {hasTime && (
              <input 
                type="time" 
                className={styles.input} 
                style={{ width: '40%' }}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            )}
          </div>
          
          <div className={styles.switchRow}>
            <span>Указать время</span>
            <div className={`${styles.switch} ${hasTime ? styles.switchOn : ''}`} onClick={() => setHasTime(!hasTime)}>
              <div className={styles.switchHandle} />
            </div>
          </div>
          
          <div className={styles.switchRow}>
            <span>Дата окончания</span>
            <div className={`${styles.switch} ${hasEndDate ? styles.switchOn : ''}`} onClick={() => setHasEndDate(!hasEndDate)}>
              <div className={styles.switchHandle} />
            </div>
          </div>

          {hasEndDate && (
            <div style={{ position: 'relative' }}>
              <div className={styles.row}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input 
                    type="text"
                    readOnly
                    placeholder="Дата окончания"
                    className={styles.input} 
                    onClick={() => setIsEndDatePickerOpen(!isEndDatePickerOpen)}
                    style={{ cursor: 'pointer', width: '100%' }}
                    value={selectedEndDate ? new Date(selectedEndDate).toLocaleDateString('ru-RU') : ''}
                  />
                  {isEndDatePickerOpen && renderDatePicker((d) => {
                    setSelectedEndDate(d);
                    setIsEndDatePickerOpen(false);
                  }, selectedEndDate)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Location */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>Место</label>
          <div className={styles.segmentedControl}>
            <button 
              className={`${styles.segment} ${locationType === 'Очно' ? styles.segmentActive : ''}`}
              onClick={() => setLocationType('Очно')}
            >Очно</button>
            <button 
              className={`${styles.segment} ${locationType === 'Онлайн' ? styles.segmentActive : ''}`}
              onClick={() => setLocationType('Онлайн')}
            >Онлайн</button>
            <button 
              className={`${styles.segment} ${locationType === 'Гибрид' ? styles.segmentActive : ''}`}
              onClick={() => setLocationType('Гибрид')}
            >Гибрид</button>
          </div>
          <div className={styles.inputWithIcon}>
            <MapPin size={20} color="#8E9299" />
            <input 
              type="text" 
              placeholder="Адрес" 
              className={styles.noOutline} 
              style={{ flex: 1, paddingLeft: 8 }}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          
          {showAuditoriumField && (
            <div className={styles.inputWithIcon}>
              <Search size={20} color="#8E9299" />
              <input 
                type="text" 
                placeholder="Аудитория" 
                className={styles.noOutline} 
                style={{ flex: 1, paddingLeft: 8 }}
                value={auditorium}
                onChange={(e) => setAuditorium(e.target.value)}
              />
            </div>
          )}

          {!showAuditoriumField && (
            <button className={styles.addBtn} onClick={() => setShowAuditoriumField(true)}>
              <Plus size={16} />
              Добавить аудиторию
            </button>
          )}
        </div>

        {/* Type */}
        <div className={styles.fieldGroup}>
          <label className={styles.label}>Тип <span className={styles.required}>*</span></label>
          <div className={styles.chipsRow}>
            {EVENT_TYPES.map(type => {
              const isSelected = selectedEventTypes.includes(type);
              const color = getEventTypeColor(type);
              return (
                <button 
                  key={type} 
                  className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
                  style={{
                    backgroundColor: isSelected ? color : '#F5F7F9',
                    color: isSelected ? 'white' : '#5F6368',
                    border: 'none'
                  }}
                  onClick={() => setSelectedEventTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Participants */}
        <div className={styles.navRow} onClick={() => setView('participants')}>
          <span className={styles.navTitle}>Участники</span>
          <div className={styles.navRight}>
            {selectedParticipants.length > 0 && <div className={styles.badge}>{selectedParticipants.length}</div>}
            <ChevronRight size={20} color="#8E9299" />
          </div>
        </div>
        
        {/* Participants Preview List */}
        {selectedParticipants.length > 0 && (
          <div className={styles.participantsPreview}>
            {selectedParticipants.map((user, idx) => {
               const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Пользователь';
               const avatar = user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`;
               return (
                <div key={user.id} className={styles.participantRowPreview}>
                  <div className={styles.participantAvatarPreviewWrapper}>
                    <img src={avatar} alt="" className={styles.participantAvatarPreview} />
                    <span>{fullName}</span>
                  </div>
                  <div className={styles.participantRoleTag}>Наблюдатель</div>
                </div>
               );
            })}
          </div>
        )}

        <hr className={styles.divider} />

        {/* Tags */}
        <div className={styles.navRow} onClick={() => setView('tags')}>
          <span className={styles.navTitle}>Теги</span>
          <div className={styles.navRight}>
            {selectedTags.length > 0 && <div className={styles.badge}>{selectedTags.length}</div>}
            <ChevronRight size={20} color="#8E9299" />
          </div>
        </div>

        {/* Tags Preview List */}
        {selectedTags.length > 0 && (
          <div className={styles.tagsPreview}>
            {selectedTags.map((tag, idx) => (
               <div key={idx} className={styles.tagPreviewChip}>
                 <span>{tag}</span>
                 <button onClick={(e) => { e.stopPropagation(); toggleTag(tag); }} className={styles.tagRemoveBtn}>
                   <X size={12} color="#8E9299" />
                 </button>
               </div>
            ))}
          </div>
        )}

        <hr className={styles.divider} />

        {/* Description */}
        <div className={styles.fieldGroup}>
          <div className={styles.descriptionHeader}>
            <label className={styles.label} style={{ marginBottom: 0 }}>Описание</label>
            <span className={styles.charCount}>{description.length} / 600</span>
          </div>
          <textarea 
            className={styles.textarea} 
            placeholder="Описание" 
            maxLength={600}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        <div style={{ height: 40 }} />
        <button 
          className={styles.publishBtn} 
          onClick={handleCreate}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Создание...' : 'Создать'}
        </button>
      </div>



      {/* Overlays for Tags and Participants */}
      {view === 'tags' && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.dragHandle}></div>
            <div className={styles.header}>
              <button onClick={() => setView('main')} className={styles.iconBtn}><ArrowLeft size={24} color="#000" /></button>
              <h2 className={styles.subTitle}>Теги</h2>
              <div style={{ width: 24 }}></div>
            </div>
            <div className={styles.subContent}>
              <div className={styles.addInput}>
                <input 
                  type="text" 
                  placeholder="Добавьте тег..." 
                  className={styles.noOutline} 
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addNewTag()}
                />
                <button 
                  onClick={addNewTag} 
                  className={styles.iconBtn}
                  style={{ padding: 4 }}
                >
                  <Plus size={20} color="#8E9299" />
                </button>
              </div>
              <div className={styles.list}>
                {availableTags.map(tag => (
                  <div key={tag} className={styles.listItem} onClick={() => toggleTag(tag)}>
                    <div className={styles.itemLeft}>
                      <span>{tag}</span>
                    </div>
                    <div className={styles.checkboxContainer}>
                      <div className={`${styles.checkbox} ${selectedTags.includes(tag) ? styles.checked : ''}`}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'participants' && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.dragHandle}></div>
            <div className={styles.header}>
              <button onClick={() => setView('main')} className={styles.iconBtn}><ArrowLeft size={24} color="#000" /></button>
              <h2 className={styles.subTitle}>Участники</h2>
              <div style={{ width: 24 }}></div>
            </div>
            <div className={styles.subContent}>
              <div className={styles.searchBar}>
                <Search size={20} color="#8E9299" />
                <input 
                  type="text" 
                  placeholder="Поиск..." 
                  className={styles.noOutline} 
                  style={{ flex: 1, marginLeft: 8 }} 
                  value={participantsSearch}
                  onChange={(e) => {
                    setParticipantsSearch(e.target.value);
                    setParticipantsOffset(0);
                    setHasMoreParticipants(true);
                  }}
                />
              </div>
              <div className={styles.list}>
                {participantsList.map((user) => {
                  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Пользователь';
                  const avatar = user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`;
                  const isSelected = selectedParticipants.some(p => p.id === user.id);
                  return (
                    <div key={user.id} className={styles.listItem} onClick={() => toggleParticipant(user)}>
                      <div className={styles.orgInfo}>
                        <img src={avatar} alt="" className={styles.orgAvatar} />
                        <span>{fullName}</span>
                      </div>
                      <div className={`${styles.checkbox} ${isSelected ? styles.checked : ''}`}></div>
                    </div>
                  );
                })}
                {hasMoreParticipants && (
                  <button 
                    onClick={loadMoreParticipants}
                    style={{ margin: '16px auto', display: 'block', padding: '8px 16px', borderRadius: 8, border: '1px solid #ddd', background: 'white' }}
                  >
                    Загрузить еще
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
