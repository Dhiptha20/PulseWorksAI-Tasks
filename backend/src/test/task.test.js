import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import taskRoutes from '../routes/taskRoutes.js';
import requiredAuth from '../middlewares/auth.js';
import request from "supertest";
import jwt from 'jsonwebtoken';
import { createTask, deleteTask, getTask, getTasks, updateTask } from '../controllers/taskController.js';
 

const app = new express();
app.use(express.json());
app.use('/api/tasks', requiredAuth, taskRoutes);

mongoose.connect("mongodb://127.0.0.1:27017/pulseworksai");

describe("Test task based PI calls/paths",() => {
  test("Need to create a new task without error",async () => {
    const response = (await request(app).post("/api/tasks")).setEncoding({"Authorization": 'Bearer $(token)'}).
    send({
         "title":"Task 1 from the test API",
         "owner":"owner"
   } )
  })
})
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

afterEach(() => jest.restoreAllMocks());

describe('task model and controller', () => {
  test('stores tasks with valid fields and defaults', async () => {
    const task = await Task.create({ title: 'Plan release', userId });

    expect(task.title).toBe('Plan release');
    expect(task.status).toBe('To do');
    expect(task.owner).toBe('');
    expect(task.description).toBe('');
  });

  test('rejects titles shorter than three characters', async () => {
    await expect(Task.create({ title: 'ab', userId })).rejects.toMatchObject({
      name: 'ValidationError'
    });
  });

  test('rejects task statuses outside the supported values', async () => {
    await expect(Task.create({ title: 'Plan release', status: 'Blocked', userId })).rejects.toMatchObject({
      name: 'ValidationError'
    });
  });

  test('lists stored tasks', async () => {
    await Task.create([
      { title: 'Older task', userId, _id: new mongoose.Types.ObjectId('000000000000000000000001') },
      { title: 'Newer task', userId, _id: new mongoose.Types.ObjectId('000000000000000000000002') }
    ]);
    const res = makeResponse();

    await getTasks({}, res);

    expect(res.json).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ title: 'Newer task' }),
      expect.objectContaining({ title: 'Older task' })
    ]));
    expect(res.json.mock.calls[0][0]).toHaveLength(2);
  });

  test('gets an existing task by id', async () => {
    const task = await Task.create({ title: 'Plan release', userId });
    const res = makeResponse();

    await getTask({ params: { id: task.id } }, res);

    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ title: 'Plan release' }));
  });

  test('returns 404 when retrieving a task that does not exist', async () => {
    const res = makeResponse();

    await getTask({ params: { id: new mongoose.Types.ObjectId().toString() } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Task not found' });
  });

  test('rejects an invalid title before attempting to create a task', async () => {
    const create = jest.spyOn(Task, 'create');
    const res = makeResponse();

    await createTask({ body: { title: 'ab' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Title must be 3–120 characters' });
    expect(create).not.toHaveBeenCalled();
  });

  test('updates an existing task and trims its title', async () => {
    const task = await Task.create({ title: 'Plan release', userId });
    const res = makeResponse();

    await updateTask({ params: { id: task.id }, body: { title: ' Updated release plan ' } }, res);

    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ title: 'Updated release plan' }));
  });

  test('deletes an existing task', async () => {
    const task = await Task.create({ title: 'Plan release', userId });
    const res = makeResponse();

    await deleteTask({ params: { id: task.id } }, res);

    expect(res.json).toHaveBeenCalledWith({ message: 'Task deleted successfully' });
    await expect(Task.findById(task.id)).resolves.toBeNull();
  });
});