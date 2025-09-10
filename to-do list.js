class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadTasks();
        this.render();
    }

    bindEvents() {
        const addBtn = document.getElementById('addBtn');
        const taskInput = document.getElementById('taskInput');
        const filterButtons = document.querySelectorAll('.filter-btn');

        addBtn.addEventListener('click', () => this.addTask());

        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
                this.updateFilterButtons(e.target);
            });
        });
    }

    addTask() {
        const taskInput = document.getElementById('taskInput');
        const text = taskInput.value.trim();

        if (text === '') {
            alert('Vui lòng nhập nội dung công việc!');
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        taskInput.value = '';
        taskInput.focus();

        this.saveTasks();
        this.render();
    }

    deleteTask(id) {
        if (confirm('Bạn có chắc muốn xóa công việc này?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.render();
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.render();
    }

    updateFilterButtons(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            default:
                return this.tasks;
        }
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    }

    render() {
        const taskList = document.getElementById('taskList');
        const filteredTasks = this.getFilteredTasks();

        this.updateStats();

        if (filteredTasks.length === 0) {
            let emptyMessage = 'Chưa có công việc nào';
            let emptyDescription = 'Hãy thêm công việc để bắt đầu quản lý';

            if (this.currentFilter === 'completed') {
                emptyMessage = 'Chưa có công việc nào được hoàn thành';
                emptyDescription = 'Hoàn thành một số công việc để xem ở đây';
            } else if (this.currentFilter === 'pending') {
                emptyMessage = 'Không có công việc nào chưa hoàn thành';
                emptyDescription = 'Tuyệt vời! Bạn đã hoàn thành tất cả công việc';
            }

            taskList.innerHTML = `
                <div class="empty-state">
                    <h3>${emptyMessage}</h3>
                    <p>${emptyDescription}</p>
                </div>
            `;
            return;
        }

        const tasksHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-content">
                    <input 
                        type="checkbox" 
                        class="task-checkbox" 
                        ${task.completed ? 'checked' : ''} 
                        onchange="todoApp.toggleTask(${task.id})"
                    />
                    <div class="task-info">
                        <span class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</span>
                        <small class="task-date">Tạo ngày: ${this.formatDate(task.createdAt)}</small>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="todoApp.editTask(${task.id})">✏️</button>
                    <button class="delete-btn" onclick="todoApp.deleteTask(${task.id})">🗑️</button>
                </div>
            </div>
        `).join('');

        taskList.innerHTML = tasksHTML;
    }

    editTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (!task) return;

        const newText = prompt('Chỉnh sửa công việc:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            this.saveTasks();
            this.render();
        }
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.warn('Không thể lưu dữ liệu:', error);
        }
    }
    loadTasks() {
        try {
            const saved = localStorage.getItem('todoTasks');
            if (saved) {
                this.tasks = JSON.parse(saved);
            }
        } catch (error) {
            console.warn('Không thể tải dữ liệu:', error);
            this.tasks = [];
        }
    }
    clearAllTasks() {
        if (confirm('Bạn có chắc muốn xóa tất cả công việc?')) {
            this.tasks = [];
            this.saveTasks();
            this.render();
        }
    }

    exportTasks() {
        const data = {
            tasks: this.tasks,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `todo-list-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        const taskInput = document.getElementById('taskInput');
        if (taskInput) {
            taskInput.focus();
        }
    }
    if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        if (window.todoApp) {
            window.todoApp.clearAllTasks();
        }
    }
});