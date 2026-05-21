import { getDatabase } from '../data/db.js';

export async function listar(req, res) {
    try {
        const db = await getDatabase();
        const tarefas = await db.all('SELECT * FROM tarefas');
        // Mapeia inteiro do SQLite (0/1) de volta para o booleano do JS
        const resposta = tarefas.map(t => ({ ...t, concluida: t.concluida === 1 }));
        res.json(resposta);
    } catch (erro) {
        res.status(500).json({ mensagem: 'Erro ao buscar tarefas.' });
    }
}

export async function criar(req, res) {
    const { titulo, usuarioId } = req.body;
    if (!titulo || !usuarioId) return res.status(400).json({ mensagem: 'Campos obrigatórios ausentes.' });

    try {
        const db = await getDatabase();
        const resultado = await db.run(
            'INSERT INTO tarefas (titulo, usuarioId, concluida) VALUES (?, ?, 0)',
            [titulo, usuarioId]
        );
        res.status(201).json({ id: resultado.lastID, titulo, concluida: false, usuarioId });
    } catch (erro) {
        if (erro.message.includes('FOREIGN KEY constraint failed')) {
            return res.status(400).json({ mensagem: 'O usuarioId informado não existe.' });
        }
        res.status(500).json({ mensagem: 'Erro ao criar tarefa.' });
    }
}

export async function listarPorUsuario(req, res) {
    const { usuarioId } = req.params;
    try {
        const db = await getDatabase();
        const tarefas = await db.all('SELECT * FROM tarefas WHERE usuarioId = ?', [usuarioId]);
        const resposta = tarefas.map(t => ({ ...t, concluida: t.concluida === 1 }));
        res.json(resposta);
    } catch (erro) {
        res.status(500).json({ mensagem: 'Erro ao buscar tarefas do usuário.' });
    }
}

export async function buscarPorId(req, res) {
    const { id } = req.params;
    try {
        const db = await getDatabase();
        const tarefa = await db.get('SELECT * FROM tarefas WHERE id = ?', [id]);
        if (!tarefa) return res.status(404).json({ mensagem: 'Tarefa não encontrada.' });
        res.json({ ...tarefa, concluida: tarefa.concluida === 1 });
    } catch (erro) {
        res.status(500).json({ mensagem: 'Erro ao buscar tarefa.' });
    }
}

export async function atualizar(req, res) {
    const { id } = req.params;
    const { titulo, usuarioId, concluida } = req.body;

    try {
        const db = await getDatabase();
        const tarefaAtual = await db.get('SELECT * FROM tarefas WHERE id = ?', [id]);
        if (!tarefaAtual) return res.status(404).json({ mensagem: 'Tarefa não encontrada.' });

        const novoTitulo = titulo ?? tarefaAtual.titulo;
        const novoUsuarioId = usuarioId ?? tarefaAtual.usuarioId;
        const novaConcluida = concluida ?? tarefaAtual.concluida;
        const concluidaValor = novaConcluida ? 1 : 0;

        await db.run(
            'UPDATE tarefas SET titulo = ?, usuarioId = ?, concluida = ? WHERE id = ?',
            [novoTitulo, novoUsuarioId, concluidaValor, id]
        );

        res.json({ id: Number(id), titulo: novoTitulo, usuarioId: novoUsuarioId, concluida: concluidaValor === 1 });
    } catch (erro) {
        if (erro.message.includes('FOREIGN KEY constraint failed')) {
            return res.status(400).json({ mensagem: 'O usuarioId informado não existe.' });
        }
        res.status(500).json({ mensagem: 'Erro ao atualizar tarefa.' });
    }
}

export async function remover(req, res) {
    const { id } = req.params;
    try {
        const db = await getDatabase();
        const resultado = await db.run('DELETE FROM tarefas WHERE id = ?', [id]);
        if (resultado.changes === 0) return res.status(404).json({ mensagem: 'Tarefa não encontrada.' });
        res.json({ mensagem: 'Tarefa removida com sucesso.' });
    } catch (erro) {
        res.status(500).json({ mensagem: 'Erro ao remover tarefa.' });
    }
}