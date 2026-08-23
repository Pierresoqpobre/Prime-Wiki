document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('enemyGrid');
    if (!grid) return;

    try {
        const response = await fetch('./api/inimigos.php', { cache: 'no-store' });
        const result = await response.json();
        grid.innerHTML = '';
        if (!result.success || !result.data.length) {
            grid.innerHTML = '<p class="empty-state">Nenhum inimigo cadastrado.</p>';
            return;
        }
        result.data.forEach(enemy => {
            const card = document.createElement('article');
            card.className = 'enemy-card';
            const image = document.createElement('img');
            image.src = enemy.foto_url || '../imagens/inimigos/image.webp';
            image.alt = enemy.nome;
            image.onerror = () => { image.src = '../imagens/inimigos/image.webp'; };
            const copy = document.createElement('div');
            copy.className = 'enemy-card-copy';
            copy.innerHTML = `<span class="enemy-status">${enemy.status || 'Ativo'}</span><h2></h2><p></p>`;
            copy.querySelector('h2').textContent = enemy.nome;
            copy.querySelector('p').textContent = enemy.descricao || 'Sem descrição cadastrada.';
            card.append(image, copy);
            grid.appendChild(card);
        });
    } catch (error) {
        grid.innerHTML = '<p class="empty-state">Não foi possível carregar os inimigos.</p>';
    }
});