import './env';
import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

import { chatController } from './controllers/chat.controller';

app.get('/api/health', (req: Request, res: Response) => {
   res.json({ status: 'ok', message: 'SportsPrototype Node Server is running!' });
});

app.post('/api/chat', chatController.sendMessage);

app.listen(PORT, () => {
   console.log(`Server listening on port ${PORT}`);
});
