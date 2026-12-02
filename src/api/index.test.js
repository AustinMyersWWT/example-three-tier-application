const request = require('supertest');
const app = require('./index');
const db = require('./db');

// Mock the database
jest.mock('./db');

describe('DELETE /tasks/:id', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return 404 when deleting a non-existent task', async () => {
    // Mock the SELECT query to return no rows (task not found)
    db.query.mockResolvedValueOnce({ rows: [] });

    const response = await request(app).delete('/tasks/999');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not found' });
    expect(db.query).toHaveBeenCalledWith('SELECT * FROM tasks WHERE id = $1', [999]);
  });

  test('should delete an existing task and return 204', async () => {
    const taskId = 1;
    const mockTask = { id: taskId, title: 'Test Task', completed: false };

    // Mock the SELECT query to return the task
    db.query.mockResolvedValueOnce({ rows: [mockTask] });
    // Mock the DELETE query
    db.query.mockResolvedValueOnce({ rows: [] });

    const response = await request(app).delete(`/tasks/${taskId}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});
    expect(db.query).toHaveBeenCalledTimes(2);
    expect(db.query).toHaveBeenNthCalledWith(1, 'SELECT * FROM tasks WHERE id = $1', [taskId]);
    expect(db.query).toHaveBeenNthCalledWith(2, 'DELETE FROM tasks WHERE id = $1', [taskId]);
  });
});
