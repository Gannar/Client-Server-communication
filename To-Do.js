const http = require('http');
const { URL } = require('url');

let todos = [];
let nextId = 1;

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method;

  res.setHeader('Content-Type', 'application/json');

  // GET /todos
  if (method === 'GET' && path === '/todos') {
    res.writeHead(200);
    return res.end(JSON.stringify(todos));
  }

  // GET /todos/:id
  if (method === 'GET' && path.startsWith('/todos/')) {
    const id = parseInt(path.split('/')[2]);
    const todo = todos.find(t => t.id === id);

    if (!todo) {
      res.writeHead(404);
      return res.end(JSON.stringify({ error: 'Todo not found' }));
    }

    res.writeHead(200);
    return res.end(JSON.stringify(todo));
  }

  // POST /todos
  if (method === 'POST' && path === '/todos') {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body);

        if (!data.title) {
          res.writeHead(400);
          return res.end(JSON.stringify({ error: 'Title is required' }));
        }

        const newTodo = {
          id: nextId++,
          title: data.title,
          completed: data.completed ?? false
        };

        todos.push(newTodo);

        res.writeHead(201);
        res.end(JSON.stringify(newTodo));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });

    return;
  }

  // PUT /todos/:id
  if (method === 'PUT' && path.startsWith('/todos/')) {
    const id = parseInt(path.split('/')[2]);
    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const todo = todos.find(t => t.id === id);

        if (!todo) {
          res.writeHead(404);
          return res.end(JSON.stringify({ error: 'Todo not found' }));
        }

        if (data.title !== undefined) todo.title = data.title;
        if (data.completed !== undefined) todo.completed = data.completed;

        res.writeHead(200);
        res.end(JSON.stringify(todo));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });

    return;
  }

  // DELETE /todos/:id
  if (method === 'DELETE' && path.startsWith('/todos/')) {
    const id = parseInt(path.split('/')[2]);
    const index = todos.findIndex(t => t.id === id);

    if (index === -1) {
      res.writeHead(404);
      return res.end(JSON.stringify({ error: 'Todo not found' }));
    }

    todos.splice(index, 1);
    res.writeHead(204);
    return res.end();
  }

  // 404 fallback
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Route not found' }));
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
