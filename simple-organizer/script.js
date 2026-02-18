document.addEventListener('DOMContentLoaded', () => {
    // === AUTH CHECK ===
    const user = localStorage.getItem('taskflow_user');
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // === UI SELECTORS ===
    const elements = {
        workspaceTitle: document.querySelector('.workspace-name span'),
        userEmailDisplay: document.getElementById('user-email-display'),
        logoutBtn: document.getElementById('logout-btn'),
        themeBtn: document.getElementById('theme-btn'),
        quickAddForm: document.getElementById('quick-add'),
        taskInput: document.getElementById('task-input'),
        dueDateInput: document.getElementById('due-date-input'),
        prioritySelect: document.getElementById('priority-select'),
        todoList: document.getElementById('todo-list-container'),
        doneList: document.getElementById('done-list-container'),
        todoCount: document.getElementById('todo-count'),
        doneCount: document.getElementById('done-count'),
        breadcrumbs: document.querySelector('.breadcrumbs'),
        searchInput: document.getElementById('search-input'),
        btnCreate: document.querySelector('.btn-create'),
        clearDoneBtn: document.getElementById('clear-done')
    };

    // === APP STATE ===
    let currentSpace = 'Projeto 1';
    let isDarkMode = localStorage.getItem('theme') !== 'light';
    let searchQuery = '';
    let tasks = JSON.parse(localStorage.getItem('taskflow_v6')) || [
        { id: 1, text: "Bem-vinda, Samira! Use o topo para criar tarefas.", priority: "high", completed: false, dueDate: "", space: "Projeto 1" }
    ];

    // === FUNCTIONS ===
    const save = () => {
        localStorage.setItem('taskflow_v6', JSON.stringify(tasks));
        render();
    };

    const toggleTheme = (forced = null) => {
        isDarkMode = forced !== null ? forced : !isDarkMode;
        document.body.classList.toggle('light-theme', !isDarkMode);
        elements.themeBtn.querySelector('i').className = isDarkMode ? 'fas fa-moon' : 'fas fa-sun';
        elements.themeBtn.querySelector('span').innerText = isDarkMode ? 'Modo Escuro' : 'Modo Claro';
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    };

    const render = () => {
        elements.todoList.innerHTML = '';
        elements.doneList.innerHTML = '';
        let tCount = 0, dCount = 0;

        // Update Counts in Sidebar
        const counts = {};
        tasks.forEach(t => { if (!t.completed) counts[t.space] = (counts[t.space] || 0) + 1; });
        document.querySelectorAll('.project-item').forEach(item => {
            const space = item.dataset.space;
            const countEl = item.querySelector('.count');
            if (countEl) countEl.innerText = counts[space] || 0;
        });

        // Filter and Sort
        let list = tasks.filter(t => currentSpace === 'All' || t.space === currentSpace);
        if (searchQuery) {
            list = list.filter(t => t.text.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 };
        list.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

        // Rendering
        list.forEach(task => {
            const item = document.createElement('div');
            item.className = `task-item ${task.completed ? 'completed' : ''}`;
            item.innerHTML = `
                <div class="check-circle" onclick="window.app.toggle(${task.id})">
                    ${task.completed ? '<i class="fas fa-check" style="color: white; font-size: 0.6rem;"></i>' : ''}
                </div>
                <span class="task-name" onclick="window.app.toggle(${task.id})">${task.text}</span>
                <div class="task-meta">
                    ${task.dueDate ? `<span style="font-size:0.7rem; color:var(--text-muted)"><i class="far fa-calendar"></i> ${task.dueDate}</span>` : ''}
                    <span class="priority-tag priority-${task.priority}">${task.priority}</span>
                    <i class="far fa-trash-alt" style="cursor:pointer; color:var(--text-muted)" onclick="window.app.del(${task.id})"></i>
                </div>
            `;
            if (task.completed) { elements.doneList.appendChild(item); dCount++; }
            else { elements.todoList.appendChild(item); tCount++; }
        });

        elements.todoCount.innerText = tCount;
        elements.doneCount.innerText = dCount;
        elements.breadcrumbs.innerHTML = `<span class="avatar-e mini">E</span> Samira Costa / ${currentSpace}`;
        document.title = `TaskFlow | ${currentSpace}`;
    };

    // === GLOBAL ACTIONS (FOR ONCLICK) ===
    window.app = {
        toggle: (id) => { tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t); save(); },
        del: (id) => { if (confirm("Deseja excluir?")) { tasks = tasks.filter(t => t.id !== id); save(); } }
    };

    // === EVENT LISTENERS ===
    elements.quickAddForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = elements.taskInput.value.trim();
        if (text) {
            tasks.push({ id: Date.now(), text, priority: elements.prioritySelect.value, dueDate: elements.dueDateInput.value, space: (currentSpace === 'All' ? 'Projeto 1' : currentSpace), completed: false });
            elements.taskInput.value = '';
            save();
        }
    });

    // === USER MENU POPUP ===
    const profileTrigger = document.getElementById('profile-menu-trigger');
    const profileDropdown = document.getElementById('profile-dropdown');
    const dropdownEmail = document.getElementById('dropdown-email');
    const logoutBtn = document.getElementById('logout-btn');
    const userNameText = document.querySelector('.user-name-text');
    const avatarInitials = document.getElementById('avatar-initials');

    if (profileTrigger) {
        profileTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
        });
    }

    // Close when clicking outside
    document.addEventListener('click', () => {
        if (profileDropdown) profileDropdown.classList.remove('show');
    });

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm("Deseja sair?")) {
                localStorage.removeItem('taskflow_user');
                window.location.href = 'login.html';
            }
        });
    }

    // Init User Labels
    if (user) {
        const name = user.split('@')[0];
        if (userNameText) userNameText.innerText = name.charAt(0).toUpperCase() + name.slice(1);
        if (avatarInitials) avatarInitials.innerText = name.substring(0, 2).toUpperCase();
        if (dropdownEmail) dropdownEmail.innerText = user;
    }
    elements.themeBtn.addEventListener('click', () => toggleTheme());
    elements.searchInput.addEventListener('input', (e) => { searchQuery = e.target.value; render(); });
    elements.clearDoneBtn.addEventListener('click', () => { tasks = tasks.filter(t => !t.completed); save(); });
    elements.btnCreate.addEventListener('click', () => elements.taskInput.focus());

    // Navigation
    document.querySelectorAll('.tree-node, .project-item').forEach(el => {
        el.addEventListener('click', () => {
            document.querySelectorAll('.tree-node, .project-item').forEach(x => x.classList.remove('active'));
            el.classList.add('active');
            currentSpace = el.dataset.space;
            render();
        });
    });

    // === INIT ===
    if (elements.workspaceTitle) elements.workspaceTitle.innerText = `Workspace de ${user.split('@')[0]}`;
    toggleTheme(isDarkMode);
    render();
});
