class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('studentTasks')) || [];
        this.taskListElement = document.getElementById('taskList');
        this.taskInput = document.getElementById('taskInput');
        this.priorityInput = document.getElementById('priorityInput');
        this.dateInput = document.getElementById('dateInput');
        this.addBtn = document.getElementById('addBtn');
        this.emptyState = document.getElementById('emptyState');
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.progressBarEl = document.getElementById('progressBar');
        this.dateDisplay = document.getElementById('currentDate');
        this.init();
    }

    init() {
        this.renderDate();
        this.renderTasks();
        this.updateStats();
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
    }

    renderDate() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        this.dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    }

    addTask() {
        const text = this.taskInput.value.trim();
        const priority = this.priorityInput.value;
        const date = this.dateInput.value;

        if (text === '') {
            alert('Please enter a task!');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            priority: priority,
            date: date,
            completed: false
        };

        this.tasks.push(newTask);
        this.saveAndRender();
        this.taskInput.value = '';
        this.dateInput.value = '';
        this.taskInput.focus();
    }

    toggleTask(id) {
        this.tasks = this.tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        this.saveAndRender();
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveAndRender();
        }
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        const newText = prompt("Edit your task:", task.text);
        
        if (newText !== null && newText.trim() !== "") {
            this.tasks = this.tasks.map(t => {
                if (t.id === id) return { ...t, text: newText.trim() };
                return t;
            });
            this.saveAndRender();
        }
    }

    saveAndRender() {
        localStorage.setItem('studentTasks', JSON.stringify(this.tasks));
        this.renderTasks();
        this.updateStats();
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

        this.totalTasksEl.textContent = total;
        this.completedTasksEl.textContent = completed;
        this.progressBarEl.textContent = `${percentage}%`;
        
        this.progressBarEl.style.color = percentage === 100 ? 'var(--success)' : 'var(--primary)';
    }

    renderTasks() {
        this.taskListElement.innerHTML = '';

        if (this.tasks.length === 0) {
            this.emptyState.classList.remove('hidden');
        } else {
            this.emptyState.classList.add('hidden');
            
            const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3 };
            const sortedTasks = [...this.tasks].sort((a, b) => {
                if (a.completed === b.completed) {
                    return priorityOrder[a.priority] - priorityOrder[b.priority];
                }
                return a.completed ? 1 : -1;
            });

            sortedTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                
                const safeText = this.escapeHtml(task.text);
                const safeDate = task.date ? `<span><i class="fa-regular fa-calendar"></i> ${task.date}</span>` : '';

                li.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="app.toggleTask(${task.id})">
                    <div class="task-content">
                        <span class="task-text">${safeText}</span>
                        <div class="task-meta">
                            <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                            ${safeDate}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="action-btn edit" onclick="app.editTask(${task.id})" title="Edit">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="action-btn delete" onclick="app.deleteTask(${task.id})" title="Delete">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                `;
                this.taskListElement.appendChild(li);
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

const app = new TodoApp();