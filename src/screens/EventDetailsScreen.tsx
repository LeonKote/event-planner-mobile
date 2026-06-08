import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Plus, Search, SlidersHorizontal, FileText, MoreVertical, X, Trash2, Calendar, Send } from 'lucide-react';
import { Event, EventNote, Board } from '../types';
import { pickImage, pickFiles } from '../utils/filePicker';
import { getEventTypeColor, getEventTypeBg } from '../utils/colors';
import { getAvatarUrl } from '../utils/avatar';
import MediaLightbox from '../components/MediaLightbox';
import { eventsService, mapApiEventDetailToAppEvent } from '../services/events';
import styles from './EventDetailsScreen.module.css';

interface EventDetailsScreenProps {
  eventId: string;
  onBack: () => void;
}

export default function EventDetailsScreen({ eventId, onBack }: EventDetailsScreenProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [photos, setPhotos] = useState<{id: string, filePath: string}[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [notes, setNotes] = useState<EventNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [mediaFilter, setMediaFilter] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [showEventMenu, setShowEventMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [selectedParticipant, setSelectedParticipant] = useState<any>(null);
  
  const [isAddDocMenuOpen, setIsAddDocMenuOpen] = useState(false);
  const [linkInput, setLinkInput] = useState('');

  // Note editor states
  const [editingNote, setEditingNote] = useState<EventNote | null | 'new'>(null);
  const [noteText, setNoteText] = useState('');

  const [board, setBoard] = useState<Board | null>(null);

  // Chat states
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatFiles, setChatFiles] = useState<File[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    import('../services/user').then(({ userService }) => {
      userService.getMe().then(user => setCurrentUserId(user?.id || null)).catch(() => {});
    });
  }, []);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const [apiEvent, photosParams, fetchedAttachments, fetchedNotes, fetchedBoard] = await Promise.all([
          eventsService.getEventById(eventId),
          eventsService.getEventPhotos(eventId, 0, 100).catch(() => []),
          eventsService.getEventAttachments(eventId).catch(() => []),
          eventsService.getEventNotes(eventId).catch(() => []),
          eventsService.getEventBoard(eventId).catch(() => null)
        ]);
        setEvent(mapApiEventDetailToAppEvent(apiEvent));
        setPhotos(photosParams || []);
        setAttachments(fetchedAttachments || []);
        setNotes(fetchedNotes || []);
        setBoard(fetchedBoard);
      } catch (e) {
        console.error('Failed to fetch event detail', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvent();
  }, [eventId]);

  useEffect(() => {
    if (activeTab === 'chat' && chatMessages.length === 0) {
      const loadChat = async () => {
        setIsChatLoading(true);
        try {
          const msgs = await eventsService.getEventChatMessages(eventId, 0, 50);
          setChatMessages(msgs.reverse());
        } catch (e) {
          console.error(e);
        } finally {
          setIsChatLoading(false);
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      };
      loadChat();
    }
  }, [activeTab, eventId]);

  const handleSendChatMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() && chatFiles.length === 0) return;
    try {
      const msg = await eventsService.sendEventChatMessageWithFiles(eventId, chatInput, chatFiles);
      setChatMessages(prev => [...prev, msg]);
      setChatInput('');
      setChatFiles([]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (e) {
      console.error(e);
      alert('Ошибка при отправке сообщения');
    }
  };

  const handleChatFileAdd = async () => {
    const files = await pickFiles(true);
    if (files && files.length > 0) {
      setChatFiles(prev => [...prev, ...files]);
    }
  };

  const removeChatFile = (index: number) => {
    setChatFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteEvent = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await eventsService.deleteEvent(eventId);
      onBack();
    } catch (e: any) {
      console.error('Failed to delete event', e);
      setDeleteError(e.message || 'Ошибка при удалении мероприятия');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateRole = async (role: string) => {
    if (!selectedParticipant || !event) return;
    try {
      await eventsService.updateParticipantRole(event.id, selectedParticipant.id, role);
      setEvent(prev => prev ? ({
        ...prev,
        organizersList: prev.organizersList?.map(p => 
          p.id === selectedParticipant.id ? { ...p, role } : p
        )
      }) : null);
      setSelectedParticipant({ ...selectedParticipant, role });
    } catch (error) {
      console.error('Failed to update participant role', error);
      alert('Не удалось обновить роль участника');
    }
  };

  const handleRemoveParticipant = () => {
    if (!selectedParticipant || !event) return;
    setEvent(prev => prev ? ({
      ...prev,
      organizersList: prev.organizersList?.filter(p => p.id !== selectedParticipant.id)
    }) : null);
    setSelectedParticipant(null);
  };

  const tabs = [
    { id: 'overview', label: 'Обзор' },
    { id: 'docs', label: 'Документы' },
    { id: 'kanban', label: 'Kanban' },
    { id: 'chat', label: 'Чат' },
    { id: 'media', label: 'Медиа' },
  ];

  const handleAddNote = () => {
    setNoteText('');
    setEditingNote('new');
  };

  const handleEditNote = (note: EventNote) => {
    setNoteText(note.text);
    setEditingNote(note);
  };

  const handleCloseNoteEditor = async () => {
    if (editingNote && editingNote !== 'new' && noteText.trim()) {
      try {
        const result = await eventsService.updateEventNote(eventId, editingNote.id, noteText);
        setNotes(prev => prev.map(n => n.id === editingNote.id ? result : n));
      } catch (e) {
        console.error('Failed to auto-update note', e);
      }
    }
    setEditingNote(null);
  };

  const handleSaveNote = async () => {
    if (!noteText.trim()) return;
    try {
      if (editingNote === 'new') {
        const result = await eventsService.createEventNote(eventId, noteText);
        setNotes([...notes, result]);
      } else if (editingNote) {
        const result = await eventsService.updateEventNote(eventId, editingNote.id, noteText);
        setNotes(notes.map(n => n.id === editingNote.id ? result : n));
      }
      setEditingNote(null);
    } catch (e) {
      console.error(e);
      alert('Ошибка при сохранении заметки');
    }
  };

  const handleDeleteNoteUI = () => {
    alert('Удаление пока не реализовано на бекенде.');
  };

  if (isLoading) {
    return <div className={styles.container} style={{justifyContent: 'center', alignItems: 'center', display: 'flex', color: 'white'}}>Загрузка...</div>;
  }

  if (!event) {
    return <div className={styles.container} style={{justifyContent: 'center', alignItems: 'center', display: 'flex', color: 'white'}}>Ошибка загрузки мероприятия</div>;
  }

  const typeToUse = event.types && event.types.length > 0 ? event.types[0] : (event.type || 'Хакатон');
  const typeColor = getEventTypeColor(typeToUse);
  const typeBg = getEventTypeBg(typeToUse);

  const handleAddMedia = async () => {
    const file = await pickImage();
    if (file) {
      setIsUploading(true);
      try {
        await eventsService.uploadEventPhoto(eventId, file);
        const updatedPhotos = await eventsService.getEventPhotos(eventId, 0, 100);
        setPhotos(updatedPhotos);
      } catch (err: any) {
        console.error(err);
        alert('Ошибка при загрузке фото');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleAddDocClick = () => {
    setIsAddDocMenuOpen(true);
  };

  const handleDocFileUpload = async () => {
    const files = await pickFiles(false);
    if (files.length > 0) {
      const file = files[0];
      try {
        await eventsService.uploadEventAttachmentFile(eventId, file);
        setAttachments(await eventsService.getEventAttachments(eventId).catch(() => []));
        setIsAddDocMenuOpen(false);
      } catch (err) {
        console.error(err);
        alert('Ошибка загрузки файла');
      }
    }
  };

  const handleLinkSubmit = async () => {
    if (!linkInput.trim()) return;
    try {
      let urlStr = linkInput.trim();
      if (!urlStr.startsWith('http')) {
        urlStr = 'https://' + urlStr;
      }
      const url = new URL(urlStr);
      const hostParts = url.hostname.replace('www.', '').split('.');
      const domain = hostParts.length > 0 ? hostParts[0] : 'Link';
      const title = domain.charAt(0).toUpperCase() + domain.slice(1);
      
      await eventsService.uploadEventAttachmentLink(eventId, title, urlStr);
      setAttachments(await eventsService.getEventAttachments(eventId).catch(() => []));
      setIsAddDocMenuOpen(false);
      setLinkInput('');
    } catch (err) {
      console.error(err);
      alert('Ошибка при добавлении ссылки');
    }
  };

  const renderDocIcon = (type: string) => {
    switch (type) {
      case 'miro':
        return (
          <div className={styles.docIconMiro}>
            <span className={styles.miroLines}></span>
          </div>
        );
      case 'word':
      case 'doc':
      case 'docx':
        return <div className={styles.docIconWord}>W</div>;
      case 'powerpoint':
      case 'ppt':
      case 'pptx':
        return <div className={styles.docIconPowerpoint}>P</div>;
      case 'figma':
        return (
          <div className={styles.docIconFigma}>
            <div className={styles.figmaDot1}></div>
            <div className={styles.figmaDot2}></div>
            <div className={styles.figmaDot3}></div>
            <div className={styles.figmaDot4}></div>
            <div className={styles.figmaDot5}></div>
          </div>
        );
      default:
        return <FileText size={24} color="#8E9299" />;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button onClick={onBack} className={styles.backBtn}><ChevronLeft size={24} /></button>
          <div className={styles.headerTitle}>
            <img src={event.image} alt="" className={styles.headerImage} />
            <h1 className={styles.title}>{event.title}</h1>
          </div>
        </div>
        <button className={styles.backBtn} onClick={() => setShowEventMenu(true)}><MoreVertical size={24} /></button>
      </div>

      <div className={styles.contentArea}>
        <div className={styles.tabsContainer}>
          <div className={styles.tabs}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.content}>
          {activeTab === 'overview' && (
            <div className={styles.overview}>
              <h2 className={styles.sectionTitle}>Основная информация</h2>
              <div className={styles.infoGrid}>
                <div className={styles.infoLabel}>Тип</div>
                <div className={styles.infoValue}>
                  <div className={styles.tagsList}>
                    {(event.types && event.types.length > 0 ? event.types : [event.type]).map((typeStr, idx) => (
                      <span key={idx} className={styles.typeTag} style={{ color: getEventTypeColor(typeStr), backgroundColor: getEventTypeBg(typeStr) }}>
                        {typeStr}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className={styles.infoLabel}>Дата и время</div>
                <div className={styles.infoValue}>{event.date}</div>
                
                <div className={styles.infoLabel}>Место</div>
                <div className={styles.infoValue}>{event.location}</div>
                
                <div className={styles.infoLabel}>Теги</div>
                <div className={styles.infoValue}>
                  <div className={styles.tagsList}>
                    {event.tags?.map(tag => (
                      <span key={tag} className={styles.tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>

              <h2 className={styles.sectionTitle}>Описание</h2>
              <p className={styles.description}>{event.description}</p>

              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Участники</h2>
                <button className={styles.addBtn}><Plus size={20} /></button>
              </div>
              <div className={styles.participantsList}>
                {event.organizersList?.map(org => (
                  <div 
                    key={org.id} 
                    className={styles.participantCard} 
                    onClick={() => {
                      if (org.role !== 'Организатор') {
                        setSelectedParticipant(org);
                      }
                    }}
                    style={{ cursor: org.role === 'Организатор' ? 'default' : 'pointer' }}
                  >
                    <div className={styles.participantInfo}>
                      <img src={org.avatar} alt="" className={styles.participantAvatar} />
                      <span className={styles.participantName}>{org.name}</span>
                    </div>
                    <span className={styles.roleTag}>{org.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className={styles.docsTab}>
              <div className={styles.docsHeader}>
                <div className={styles.mediaTitleRow}>
                  <h2 className={styles.mediaTitle}>Документы</h2>
                  <button className={styles.addMediaBtn} onClick={handleAddDocClick}>
                    <Plus size={24} />
                  </button>
                </div>
                <p className={styles.mediaSubtitle}>
                  Загружайте файлы и добавляйте ссылки на документы, презентации, таблицы и другие материалы мероприятия
                </p>
                
                <div className={styles.searchRow}>
                  <div className={styles.searchBar}>
                    <Search size={20} className={styles.searchIcon} />
                    <input type="text" placeholder="Поиск..." className={styles.searchInput} />
                  </div>
                  <button className={styles.filterBtn}>
                    <SlidersHorizontal size={20} />
                  </button>
                </div>
              </div>

              <div className={styles.docsList}>
                {attachments.map(att => (
                  <div key={att.id} className={styles.docItem}>
                    {renderDocIcon(att.linkSiteKey?.toLowerCase() || att.fileExtension?.replace('.', '').toLowerCase() || 'other')}
                    <span className={styles.docName}>{att.title || att.originalFileName}</span>
                  </div>
                ))}
              </div>

              <div className={styles.notesSection}>
                <div className={styles.mediaTitleRow}>
                  <h2 className={styles.mediaTitle}>Идеи и заметки</h2>
                  <button className={styles.addMediaBtn} onClick={handleAddNote}>
                    <Plus size={24} />
                  </button>
                </div>
                <p className={styles.mediaSubtitle}>
                  Записывайте идеи, мысли и короткие заметки по мероприятию
                </p>

                <div className={styles.notesGrid}>
                  {notes.map(note => {
                    const d = new Date(note.createdAt);
                    const timeString = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return (
                      <div key={note.id} className={styles.noteCard} onClick={() => handleEditNote(note)}>
                        <span className={styles.noteTime}>{timeString}</span>
                        <p className={styles.noteText}>{note.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className={styles.chatTab}>
              <div className={styles.chatMessagesArea}>
                {isChatLoading ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#8E9299' }}>Загрузка...</div>
                ) : chatMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#8E9299' }}>Нет сообщений</div>
                ) : (
                  chatMessages.map(msg => {
                    // Check logic based on user ID or if sender is current user
                    // Some messages missing sender (my sent message maybe returns full sender or just userId?)
                    const isMe = currentUserId && ((msg.sender && msg.sender.id === currentUserId) || msg.userId === currentUserId);
                    
                    const timeString = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    
                    if (isMe) {
                      return (
                        <div key={msg.id} className={styles.myMessageWrapper}>
                          <div className={styles.myMessage}>
                            <span className={styles.messageText}>{msg.text}</span>
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className={styles.messageAttachments}>
                                {msg.attachments.map((att: any) => (
                                  <a key={att.id} href={`https://cpbeventplanner.ru${att.filePath}`} target="_blank" rel="noreferrer" className={styles.attachmentLink}>
                                    <FileText size={16} /> {att.originalFileName}
                                  </a>
                                ))}
                              </div>
                            )}
                            <span className={styles.messageTime}>{timeString}</span>
                          </div>
                        </div>
                      );
                    } else {
                      const senderName = msg.sender ? `${msg.sender.firstName || ''} ${msg.sender.lastName || ''}`.trim() || 'Пользователь' : 'Пользователь';
                      return (
                        <div key={msg.id} className={styles.otherMessageWrapper}>
                          <div className={styles.otherMessage}>
                            <div className={styles.otherMessageSender}>{senderName}</div>
                            <span className={styles.messageTextSecondary}>{msg.text}</span>
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className={styles.messageAttachments}>
                                {msg.attachments.map((att: any) => (
                                  <a key={att.id} href={`https://cpbeventplanner.ru${att.filePath}`} target="_blank" rel="noreferrer" className={styles.attachmentLinkSecondary}>
                                    <FileText size={16} /> {att.originalFileName}
                                  </a>
                                ))}
                              </div>
                            )}
                            <span className={styles.messageTimeSecondary}>{timeString}</span>
                          </div>
                        </div>
                      );
                    }
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className={styles.chatInputContainer}>
                {chatFiles.length > 0 && (
                  <div className={styles.chatFilesPreview}>
                    {chatFiles.map((file, idx) => (
                      <div key={idx} className={styles.chatFileBadge}>
                        <span className={styles.chatFileName}>{file.name}</span>
                        <button type="button" onClick={() => removeChatFile(idx)}>
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <form className={styles.chatInputArea} onSubmit={handleSendChatMessage}>
                  <button 
                    type="button" 
                    className={styles.chatAttachBtn}
                    onClick={handleChatFileAdd}
                  >
                    <Plus size={20} color="#8E9299" />
                  </button>
                  <input
                    className={styles.chatInput}
                    type="text"
                    placeholder="Напишите сообщение..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button type="submit" className={styles.chatSendBtn} disabled={!chatInput.trim() && chatFiles.length === 0}>
                    <Send size={20} color={(chatInput.trim() || chatFiles.length > 0) ? "#1976D2" : "#8E9299"} />
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className={styles.mediaTab}>
              <div className={styles.mediaHeader}>
                <div className={styles.mediaTitleRow}>
                  <h2 className={styles.mediaTitle}>Фото и видео</h2>
                  <button className={styles.addMediaBtn} onClick={handleAddMedia}>
                    <Plus size={24} />
                  </button>
                </div>
                <p className={styles.mediaSubtitle}>
                  Загружайте фотографии и видеозаписи с мероприятия
                </p>
                <div className={styles.mediaFilters}>
                  <button 
                    className={`${styles.mediaFilterBtn} ${mediaFilter === 'all' ? styles.mediaFilterActive : ''}`}
                    onClick={() => setMediaFilter('all')}
                  >
                    Все
                  </button>
                  <button 
                    className={`${styles.mediaFilterBtn} ${mediaFilter === 'photo' ? styles.mediaFilterActive : ''}`}
                    onClick={() => setMediaFilter('photo')}
                  >
                    Фото
                  </button>
                  <button 
                    className={`${styles.mediaFilterBtn} ${mediaFilter === 'video' ? styles.mediaFilterActive : ''}`}
                    onClick={() => setMediaFilter('video')}
                  >
                    Видео
                  </button>
                </div>
              </div>

              <div className={styles.mediaGrid}>
                {isUploading && (
                  <div className={styles.mediaItem} style={{display:'flex',justifyContent:'center',alignItems:'center',background:'#f3f4f6'}}>
                    <span style={{color:'#8E9299'}}>Загрузка...</span>
                  </div>
                )}
                {photos.map((photo, index) => (
                  <div 
                    key={photo.id} 
                    className={styles.mediaItem}
                    onClick={() => setLightboxIndex(index)}
                  >
                    <img src={`https://cpbeventplanner.ru${photo.filePath}`} alt="" className={styles.mediaImage} />
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'kanban' && (
            <div className={styles.kanbanTab}>
              <div className={styles.kanbanHeader}>
                <div className={styles.searchBar}>
                  <Search size={20} className={styles.searchIcon} />
                  <input type="text" placeholder="Поиск..." className={styles.searchInput} />
                </div>
                <button className={styles.filterBtn}>
                  <SlidersHorizontal size={20} />
                </button>
                <button className={styles.kanbanAddBtn}>
                  <Plus size={24} />
                </button>
              </div>

              <div className={styles.kanbanBoard}>
                {board?.columns.map(col => (
                  <div key={col.id} className={styles.kanbanColumn}>
                    <div className={styles.kanbanColumnHeader}>
                      <div className={styles.kanbanColumnTitleGroup}>
                        <div className={styles.kanbanDot} />
                        <h3 className={styles.kanbanColumnTitle}>{col.name}</h3>
                        <span className={styles.kanbanColumnCount}>{col.tasks.length}</span>
                      </div>
                      <button className={styles.kanbanColMenuBtn}>
                        <MoreVertical size={20} />
                      </button>
                    </div>

                    <div className={styles.kanbanTasks}>
                      {col.tasks.map(task => (
                        <div key={task.id} className={styles.kanbanTask}>
                          <div className={styles.kanbanTaskPriority}>
                            {task.priority === 'Urgent' ? 'Срочно' : task.priority === 'Medium' ? 'Средний' : task.priority}
                          </div>
                          <h4 className={styles.kanbanTaskTitle}>{task.title}</h4>
                          {task.description && (
                            <p className={styles.kanbanTaskDesc}>
                              {task.description}
                            </p>
                          )}
                          <div className={styles.kanbanTaskFooter}>
                            <div className={styles.kanbanTaskAssignee}>
                              <img src={getAvatarUrl(task.assigneeAvatarUrl, task.assigneeDisplayName)} alt="" className={styles.kanbanAvatar} />
                              <span className={styles.kanbanAssigneeName}>{task.assigneeDisplayName || 'Не назначен'}</span>
                            </div>
                            <div className={styles.kanbanTaskDate}>
                              <Calendar size={14} />
                              <span>{task.dueDate ? `До ${new Date(task.dueDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}` : 'Нет срока'}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {isAddDocMenuOpen && (
        <div className={styles.overlay} onClick={() => setIsAddDocMenuOpen(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.dragHandle}></div>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Новый документ</h3>
              <button className={styles.iconBtn} onClick={() => setIsAddDocMenuOpen(false)}>
                <X size={24} color="#8E9299" />
              </button>
            </div>
            <div className={styles.modalContent}>
              <button 
                onClick={handleDocFileUpload}
                className={styles.docUploadBtn}
              >
                <FileText size={20} color="#8E9299" />
                <span>Выбрать файл</span>
              </button>

              <div className={styles.linkInputContainer}>
                <div className={styles.linkInputWrapper}>
                  <div className={styles.linkIconWrapper}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8E9299" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Ссылка"
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    className={styles.linkInput}
                    onKeyDown={(e) => e.key === 'Enter' && handleLinkSubmit()}
                  />
                  <button onClick={handleLinkSubmit} className={styles.addLinkBtn}>
                    <Plus size={20} color="#8E9299" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {lightboxIndex !== null && photos.length > 0 && (
        <MediaLightbox 
          key={`lightbox-${lightboxIndex}-${photos.length}`}
          images={photos.map(p => `https://cpbeventplanner.ru${p.filePath}`)} 
          initialIndex={lightboxIndex} 
          onClose={() => setLightboxIndex(null)} 
          onDelete={async (index) => {
            const photoIds = [photos[index].id];
            try {
              await eventsService.deleteEventPhotos(eventId, photoIds);
              const updatedPhotos = [...photos];
              updatedPhotos.splice(index, 1);
              setPhotos(updatedPhotos);
              if (updatedPhotos.length === 0) {
                setLightboxIndex(null);
              } else if (index >= updatedPhotos.length) {
                setLightboxIndex(updatedPhotos.length - 1);
              }
            } catch (e) {
              console.error('Failed to delete photo', e);
              alert('Ошибка при удалении медиа');
            }
          }}
        />
      )}

      {editingNote !== null && (
        <div className={styles.noteEditorFullscreen}>
          <div className={styles.noteEditorHeader}>
            <button className={styles.iconBtn} onClick={handleCloseNoteEditor}>
              <ChevronLeft size={24} color="#fff" />
            </button>
            <h2 className={styles.noteEditorTitle}>{editingNote === 'new' ? 'Новая заметка' : 'Заметка'}</h2>
            <div style={{ width: 24 }}></div>
          </div>
          <div className={styles.noteEditorContent}>
            <div className={styles.noteEditorAreaWrapper}>
              <textarea
                className={styles.noteEditorTextarea}
                placeholder={editingNote === 'new' ? 'Новая заметка...' : ''}
                value={noteText}
                onChange={(e) => {
                  if (e.target.value.length <= 120) {
                    setNoteText(e.target.value);
                  }
                }}
                maxLength={120}
              />
              <div className={styles.noteEditorCharCount}>
                {noteText.length}/120
              </div>
            </div>

            <div style={{ flex: 1 }}></div>

            {editingNote === 'new' ? (
              <button 
                className={noteText.trim().length > 0 ? styles.noteEditorSaveBtnActive : styles.noteEditorSaveBtn}
                onClick={handleSaveNote}
              >
                Создать
              </button>
            ) : (
              <button 
                className={styles.noteEditorDeleteBtn}
                onClick={handleDeleteNoteUI}
              >
                <Trash2 size={20} />
                Удалить заметку
              </button>
            )}
          </div>
        </div>
      )}

      {/* Participant Actions Modal */}
      {selectedParticipant && (
        <div className={styles.overlay} onClick={() => setSelectedParticipant(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.dragHandle}></div>
            <div className={styles.modalHeader}>
              <div className={styles.participantProfile}>
                <img src={selectedParticipant.avatar} alt="" className={styles.modalAvatar} />
                <h3 className={styles.modalTitle}>{selectedParticipant.name}</h3>
              </div>
              <button className={styles.iconBtn} onClick={() => setSelectedParticipant(null)}><X size={24} color="#8E9299" /></button>
            </div>
            <div className={styles.modalContent}>
              <h4 className={styles.menuLabel}>Роль</h4>
              <div className={styles.rolesGrid}>
                {['Редактор', 'Помощник', 'Наблюдатель'].map(role => (
                  <button 
                    key={role} 
                    className={`${styles.roleOption} ${selectedParticipant.role === role ? styles.roleActive : ''}`}
                    onClick={() => handleUpdateRole(role)}
                  >
                    {role}
                  </button>
                ))}
              </div>
              
              <div className={styles.modalDivider}></div>
              
              <button className={styles.dangerBtn} onClick={handleRemoveParticipant}>
                <X size={20} />
                <span>Удалить из мероприятия</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Menu Modal */}
      {showEventMenu && (
        <div className={styles.overlay} onClick={() => setShowEventMenu(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.dragHandle}></div>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Управление мероприятием</h3>
              <button className={styles.iconBtn} onClick={() => setShowEventMenu(false)}><X size={24} color="#8E9299" /></button>
            </div>
            <div className={styles.modalContent}>
              {deleteError && (
                <div style={{ 
                  color: '#FF4D4D', 
                  fontSize: '14px', 
                  marginBottom: '16px', 
                  padding: '12px', 
                  background: 'rgba(255, 77, 77, 0.08)', 
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 77, 77, 0.2)'
                }}>
                  {deleteError}
                </div>
              )}
              <button 
                className={styles.dangerBtn}
                onClick={handleDeleteEvent}
                disabled={isDeleting}
              >
                <Trash2 size={20} />
                <span>{isDeleting ? 'Удаление...' : 'Удалить мероприятие'}</span>
              </button>
            </div>
            <div style={{ height: 24 }} />
          </div>
        </div>
      )}
    </div>
  );
}
