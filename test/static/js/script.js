// // Конфигурация
// const ADMIN_ID = '8036875641';
// const API_URL = window.location.origin;

// // Глобальные переменные
// let tasks = [];
// let userData = {
//     balance: 0,
//     completedTasks: 0,
//     completedTasksIds: [],
//     pendingVerification: []
// };

// // Инициализация при загрузке
// document.addEventListener('DOMContentLoaded', function() {
//     initTelegramWebApp();
//     loadUserProfile();
//     initTheme();
//     checkAdminRights();
//     loadTasksFromServer();
//     setupEventListeners();
// });

// // Инициализация Telegram WebApp
// function initTelegramWebApp() {
//     try {
//         if (typeof Telegram !== 'undefined') {
//             Telegram.WebApp.ready();
//             Telegram.WebApp.expand();
//             Telegram.WebApp.enableClosingConfirmation();
//         }
//     } catch (error) {
//         console.log('Telegram WebApp не доступен');
//     }
// }

// // Загрузка профиля пользователя
// function loadUserProfile() {
//     try {
//         if (typeof Telegram !== 'undefined') {
//             const user = Telegram.WebApp.initDataUnsafe.user;
//             if (user) {
//                 document.getElementById('user-name').textContent = 
//                     user.first_name + (user.last_name ? ' ' + user.last_name : '');
                
//                 document.getElementById('user-username').textContent = 
//                     user.username ? '@' + user.username : 'Без username';
                
//                 const firstName = user.first_name || '';
//                 const lastName = user.last_name || '';
//                 const avatarText = (firstName.charAt(0) + (lastName ? lastName.charAt(0) : '')).toUpperCase();
//                 document.getElementById('user-avatar').textContent = avatarText;
//             }
//         }
//     } catch (error) {
//         console.log('Не удалось загрузить данные пользователя');
//     }
// }

// // Загрузка заданий с сервера
// async function loadTasksFromServer() {
//     try {
//         showLoading(true);
//         const response = await fetch(`${API_URL}/api/tasks`);
//         if (response.ok) {
//             tasks = await response.json();
//             renderTasks();
//         } else {
//             console.error('Ошибка загрузки заданий');
//             showNotification('Ошибка загрузки заданий', true);
//         }
//     } catch (error) {
//         console.error('Ошибка:', error);
//         showNotification('Ошибка соединения с сервером', true);
//     } finally {
//         showLoading(false);
//     }
// }

// // Показать/скрыть загрузку
// function showLoading(show) {
//     const loader = document.getElementById('loading-indicator');
//     if (loader) {
//         loader.style.display = show ? 'block' : 'none';
//     }
// }

// // Рендеринг заданий
// function renderTasks() {
//     const newContainer = document.getElementById('new-tasks-container');
//     const completedContainer = document.getElementById('completed-tasks-container');
    
//     newContainer.innerHTML = '';
//     completedContainer.innerHTML = '';
    
//     if (tasks.length === 0) {
//         newContainer.innerHTML = `
//             <div class="empty-state">
//                 <div class="empty-icon">📭</div>
//                 <div class="empty-text">Нет доступных заданий</div>
//             </div>
//         `;
//         return;
//     }
    
//     // Рендерим активные задания
//     tasks.forEach((task) => {
//         const limitedBadge = task.limited ? '<span class="limited-offer">ОГРАНИЧЕННОЕ</span>' : '';
//         const taskHTML = `
//             <div class="task-card" onclick="openTaskModal(${task.id})" data-task-id="${task.id}">
//                 <div class="task-header">
//                     <div class="task-title">${task.title}</div>
//                     <div class="task-reward">+${task.reward} ₽</div>
//                 </div>
//                 <div class="task-desc">${task.description}</div>
//                 <div class="task-meta">
//                     <span>⏱️ ${task.time}</span>
//                     <div class="task-difficulty">
//                         <span>🎯 ${task.difficulty}</span>
//                         ${limitedBadge}
//                     </div>
//                 </div>
//                 <div class="task-completions">Выполнили: ${task.completions} человек</div>
//             </div>
//         `;
//         newContainer.innerHTML += taskHTML;
//     });
    
//     // Добавляем кнопки удаления для администратора
//     if (checkAdminRights()) {
//         addDeleteButtonsToTasks();
//     }
// }

// // Проверка прав администратора
// function checkAdminRights() {
//     try {
//         if (typeof Telegram !== 'undefined') {
//             const user = Telegram.WebApp.initDataUnsafe.user;
//             if (user && user.id.toString() === ADMIN_ID) {
//                 document.getElementById('admin-panel').style.display = 'block';
//                 return true;
//             }
//         }
//         return false;
//     } catch (error) {
//         return false;
//     }
// }

// // Добавление кнопок удаления для администратора
// function addDeleteButtonsToTasks() {
//     const taskCards = document.querySelectorAll('.task-card');
//     taskCards.forEach(card => {
//         const taskId = parseInt(card.getAttribute('data-task-id'));
//         if (isNaN(taskId)) return;
        
//         const deleteBtn = document.createElement('button');
//         deleteBtn.innerHTML = '🗑️';
//         deleteBtn.className = 'delete-task-btn';
//         deleteBtn.title = 'Удалить задание';
//         deleteBtn.onclick = (e) => {
//             e.stopPropagation();
//             deleteTaskFromServer(taskId);
//         };
        
//         card.style.position = 'relative';
//         card.appendChild(deleteBtn);
//     });
// }

// // Удаление задания через сервер
// async function deleteTaskFromServer(taskId) {
//     if (!confirm('❓ Вы уверены, что хотите удалить это задание?')) return;
    
//     try {
//         const initData = typeof Telegram !== 'undefined' ? Telegram.WebApp.initData : '';
        
//         const response = await fetch(`${API_URL}/api/tasks/${taskId}`, {
//             method: 'DELETE',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify({
//                 initData: initData
//             })
//         });
        
//         if (response.ok) {
//             showNotification('✅ Задание удалено!');
//             loadTasksFromServer(); // Перезагружаем задания
//         } else {
//             const error = await response.json();
//             showNotification('❌ ' + (error.error || 'Ошибка удаления задания'), true);
//         }
//     } catch (error) {
//         console.error('Ошибка:', error);
//         showNotification('❌ Ошибка соединения с сервером', true);
//     }
// }

// // Добавление нового задания (для админа)
// async function addNewTask() {
//     if (!checkAdminRights()) {
//         showNotification('❌ Недостаточно прав для добавления заданий', true);
//         return;
//     }

//     const title = document.getElementById('task-title').value.trim();
//     const description = document.getElementById('task-desc').value.trim();
    
//     if (!title || !description) {
//         showNotification('❌ Заполните название и описание задания', true);
//         return;
//     }

//     try {
//         const initData = typeof Telegram !== 'undefined' ? Telegram.WebApp.initData : '';
        
//         const response = await fetch(`${API_URL}/api/tasks`, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify({
//                 title: title,
//                 description: description,
//                 reward: parseInt(document.getElementById('task-reward').value) || 50,
//                 category: document.getElementById('task-category').value,
//                 time: document.getElementById('task-time').value,
//                 difficulty: document.getElementById('task-difficulty').value,
//                 limited: document.getElementById('task-limited').checked,
//                 url: document.getElementById('task-url').value,
//                 initData: initData
//             })
//         });

//         if (response.ok) {
//             showNotification('✅ Задание добавлено!');
//             // Очищаем форму
//             document.getElementById('task-title').value = '';
//             document.getElementById('task-desc').value = '';
//             document.getElementById('task-reward').value = '50';
//             document.getElementById('task-url').value = '';
//             document.getElementById('task-limited').checked = false;
            
//             // Перезагружаем задания
//             loadTasksFromServer();
//         } else {
//             const error = await response.json();
//             showNotification('❌ ' + (error.error || 'Ошибка добавления задания'), true);
//         }
//     } catch (error) {
//         console.error('Ошибка:', error);
//         showNotification('❌ Ошибка соединения с сервером', true);
//     }
// }

// // Открытие модального окна задания
// function openTaskModal(taskId) {
//     const task = tasks.find(t => t.id === taskId);
//     if (!task) return;
    
//     currentTask = task;
//     document.getElementById('modal-task-title').textContent = task.title;
//     document.getElementById('modal-task-desc').textContent = task.description;
//     document.getElementById('modal-task-reward').textContent = '+' + task.reward + ' ₽';
//     document.getElementById('modal-task-url').textContent = task.url || 'https://example.com';
    
//     const modal = document.getElementById('task-modal');
//     modal.style.display = 'flex';
//     setTimeout(() => modal.classList.add('show'), 10);
// }

// // Закрытие модального окна
// function closeModal() {
//     const modal = document.getElementById('task-modal');
//     modal.classList.remove('show');
//     setTimeout(() => {
//         modal.style.display = 'none';
//         currentTask = null;
//     }, 300);
// }

// // Начало задания
// function startTask() {
//     if (!currentTask) return;
    
//     if (currentTask.url) {
//         window.open(currentTask.url, '_blank');
//     }
//     closeModal();
//     showNotification('Задание начато! Вернитесь после выполнения.');
// }

// // Инициализация темы
// function initTheme() {
//     const savedTheme = localStorage.getItem('theme');
//     if (savedTheme === 'dark') {
//         document.body.classList.add('dark-theme');
//         document.getElementById('theme-icon').textContent = '☀️';
//     }
// }

// // Переключение темы
// function toggleTheme() {
//     const body = document.body;
//     const themeIcon = document.getElementById('theme-icon');
    
//     if (body.classList.contains('dark-theme')) {
//         body.classList.remove('dark-theme');
//         themeIcon.textContent = '🌙';
//         localStorage.setItem('theme', 'light');
//     } else {
//         body.classList.add('dark-theme');
//         themeIcon.textContent = '☀️';
//         localStorage.setItem('theme', 'dark');
//     }
// }

// // Показ вкладки
// function showTab(tabId) {
//     document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
//     document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
//     document.getElementById(tabId).classList.add('active');
//     document.querySelector(`.nav-item[data-tab="${tabId}"]`).classList.add('active');
// }

// // Переключение вкладок заданий
// function switchTasksTab(tabName) {
//     document.querySelectorAll('.tasks-tab').forEach(tab => tab.classList.remove('active'));
//     document.querySelector(`.tasks-tab[data-tab="${tabName}"]`).classList.add('active');
    
//     if (tabName === 'new') {
//         document.getElementById('new-tasks-container').style.display = 'flex';
//         document.getElementById('completed-tasks-container').style.display = 'none';
//     } else {
//         document.getElementById('new-tasks-container').style.display = 'none';
//         document.getElementById('completed-tasks-container').style.display = 'flex';
//     }
// }

// // Переключение вкладок администратора
// function switchAdminTab(tabName) {
//     document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
//     document.querySelectorAll('.admin-tab-content').forEach(tab => tab.style.display = 'none');
    
//     document.querySelector(`.admin-tab[data-admin-tab="${tabName}"]`).classList.add('active');
//     document.getElementById(`admin-${tabName}-tab`).style.display = 'block';
// }

// // Вывод денег
// function withdrawMoney() {
//     if (userData.balance < 50) {
//         showNotification('Минимальная сумма для вывода: 50 ₽', true);
//         return;
//     }
    
//     showNotification(`Запрос на вывод ${userData.balance} ₽ отправлен! Ожидайте обработки.`);
//     userData.balance = 0;
//     updateUserData();
// }

// // Обновление данных пользователя
// function updateUserData() {
//     document.getElementById('user-balance').textContent = userData.balance + ' ₽';
//     document.getElementById('completed-tasks').textContent = userData.completedTasks;
    
//     const successRate = userData.completedTasks > 0 ? 
//         Math.round((userData.completedTasks / (userData.completedTasks + 12)) * 100) : 0;
//     document.getElementById('success-rate').textContent = successRate + '%';
// }

// // Применение фильтров
// function applyFilters() {
//     showNotification('Фильтры применены!');
// }

// // Прокрутка к заданиям
// function scrollToTasks() {
//     document.getElementById('new-tasks-container').scrollIntoView({ behavior: 'smooth' });
// }

// // Открытие модального окна размещения поста
// function openPostModal() {
//     const modal = document.getElementById('post-modal');
//     modal.style.display = 'flex';
//     setTimeout(() => modal.classList.add('show'), 10);
// }

// // Закрытие модального окна размещения поста
// function closePostModal() {
//     const modal = document.getElementById('post-modal');
//     modal.classList.remove('show');
//     setTimeout(() => modal.style.display = 'none', 300);
// }

// // Размещение поста
// function placePost() {
//     const message = encodeURIComponent("Сап✋\nЯ хочу разместить у тебя объявление!!");
//     const telegramUrl = `tg://resolve?domain=LinkGoldAssistant&start=${message}`;
    
//     window.location.href = telegramUrl;
//     setTimeout(() => {
//         window.open(`https://t.me/LinkGoldAssistant?start=${message}`, '_blank');
//     }, 500);
    
//     closePostModal();
// }

// // Показать уведомление
// function showNotification(message, isError = false) {
//     try {
//         if (typeof Telegram !== 'undefined') {
//             Telegram.WebApp.showAlert(message);
//         } else {
//             alert(message);
//         }
//     } catch (error) {
//         alert(message);
//     }
// }

// // Настройка обработчиков событий
// function setupEventListeners() {
//     // Обработчики для модальных окон
//     document.addEventListener('click', function(e) {
//         if (e.target === document.getElementById('task-modal')) closeModal();
//         if (e.target === document.getElementById('post-modal')) closePostModal();
//     });
    
//     document.addEventListener('keydown', function(e) {
//         if (e.key === 'Escape') {
//             closeModal();
//             closePostModal();
//         }
//     });
    
//     // Обработчик для формы добавления задания
//     const taskForm = document.getElementById('task-form');
//     if (taskForm) {
//         taskForm.addEventListener('submit', function(e) {
//             e.preventDefault();
//             addNewTask();
//         });
//     }
// }

// // Создаем индикатор загрузки если его нет
// function createLoadingIndicator() {
//     if (!document.getElementById('loading-indicator')) {
//         const loader = document.createElement('div');
//         loader.id = 'loading-indicator';
//         loader.style.cssText = `
//             position: fixed;
//             top: 50%;
//             left: 50%;
//             transform: translate(-50%, -50%);
//             background: var(--card-bg);
//             padding: 20px;
//             border-radius: 12px;
//             box-shadow: 0 4px 20px var(--shadow);
//             z-index: 10000;
//             display: none;
//         `;
//         loader.innerHTML = `
//             <div style="text-align: center;">
//                 <div style="font-size: 24px; margin-bottom: 10px;">⏳</div>
//                 <div>Загрузка...</div>
//             </div>
//         `;
//         document.body.appendChild(loader);
//     }
// }

// // Инициализация индикатора загрузки
// createLoadingIndicator();

