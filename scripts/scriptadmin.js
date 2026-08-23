document.addEventListener('DOMContentLoaded', () => {
    const adminPanel = document.getElementById('adminPanel');
    const api = './api';
    let state = { users: [], enemies: [] };

    async function request(path, options) {
        const response = await fetch(`${api}/${path}`, options);
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Operação não concluída.');
        return result;
    }

    function fillForm(form, item) {
        Object.keys(item).forEach(key => { if (form.elements[key]) form.elements[key].value = item[key] ?? ''; });
        form.elements.id.value = item.id;
    }

    function renderList() {
        const usersList = document.getElementById('usersList');
        const enemiesList = document.getElementById('enemiesList');
        usersList.innerHTML = state.users.map(user => `<div class="admin-row"><span><strong>${user.nome}</strong><small>${user.email} | ${user.tempo ?? 'sem tempo'}</small></span><button data-edit-user="${user.id}" type="button">Editar</button><button data-delete="user" data-id="${user.id}" type="button">Excluir</button></div>`).join('') || '<p class="empty-state">Nenhum usuário.</p>';
        enemiesList.innerHTML = state.enemies.map(enemy => `<div class="admin-row"><span><strong>${enemy.nome}</strong><small>${enemy.status}</small></span><button data-edit-enemy="${enemy.id}" type="button">Editar</button><button data-delete="enemy" data-id="${enemy.id}" type="button">Excluir</button></div>`).join('') || '<p class="empty-state">Nenhum inimigo.</p>';
    }

    async function load() {
        const result = await request('admin.php');
        state = result;
        renderList();
    }

    // Attempt to load admin data immediately; redirect to normal login if not authorized
    (async () => {
        try {
            await load();
            adminPanel.hidden = false;
        } catch (error) {
            // Not authorized as admin - go to the normal login page
            window.location.href = 'login.html';
        }
    })();

    async function save(event, entity) {
        event.preventDefault();
        const data = new FormData(event.target);
        data.append('entity', entity);
        data.append('action', 'save');
        try { await request('admin.php', { method: 'POST', body: data }); event.target.reset(); await load(); }
        catch (error) { document.getElementById('adminMessage').textContent = error.message; }
    }
    document.getElementById('userForm').addEventListener('submit', event => save(event, 'user'));
    document.getElementById('enemyForm').addEventListener('submit', event => save(event, 'enemy'));
    document.getElementById('clearUserForm').addEventListener('click', () => document.getElementById('userForm').reset());
    document.getElementById('clearEnemyForm').addEventListener('click', () => document.getElementById('enemyForm').reset());
    document.getElementById('adminLogout').addEventListener('click', async () => { await request('admin_logout.php'); location.reload(); });
    document.addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.dataset.editUser) fillForm(document.getElementById('userForm'), state.users.find(item => item.id == button.dataset.editUser));
        if (button.dataset.editEnemy) fillForm(document.getElementById('enemyForm'), state.enemies.find(item => item.id == button.dataset.editEnemy));
        if (button.dataset.delete && confirm('Excluir este registro?')) {
            const data = new FormData(); data.append('action', 'delete'); data.append('entity', button.dataset.delete); data.append('id', button.dataset.id);
            try { await request('admin.php', { method: 'POST', body: data }); await load(); } catch (error) { document.getElementById('adminMessage').textContent = error.message; }
        }
    });
});