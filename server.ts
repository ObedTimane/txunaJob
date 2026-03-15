import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "./server/db.js";
import multer from "multer";

const JWT_SECRET = process.env.JWT_SECRET || "txuna_job_secret_key";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

  app.use(cors());
  app.use(express.json());

  // Multer for uploads
  const storage = multer.diskStorage({
    destination: './public/uploads/',
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname));
    }
  });
  const upload = multer({ storage });

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  // --- API Routes ---

  // Auth
  app.post("/api/auth/register", async (req: any, res: any) => {
    const { email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare('INSERT INTO users (email, password, role) VALUES (?, ?, ?)').run(email, hashedPassword, role || 'user');
      const token = jwt.sign({ id: result.lastInsertRowid, email, role: role || 'user' }, JWT_SECRET);
      res.json({ token, user: { id: result.lastInsertRowid, email, role: role || 'user' } });
    } catch (err: any) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post("/api/auth/login", async (req: any, res: any) => {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  });

  // Categories
  app.get("/api/categories", (req: any, res: any) => {
    const categories = db.prepare('SELECT * FROM categories WHERE approved = 1').all();
    res.json(categories);
  });

  app.post("/api/categories/request", authenticate, (req: any, res: any) => {
    const { name } = req.body;
    try {
      db.prepare('INSERT INTO categories (name, approved) VALUES (?, 0)').run(name);
      res.json({ message: 'Category request submitted' });
    } catch (err) {
      res.status(400).json({ error: 'Category already exists' });
    }
  });

  // Technicians
  app.get("/api/technicians/me", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare(`
      SELECT t.*, c.name as category_name 
      FROM technicians t 
      JOIN categories c ON t.category_id = c.id 
      WHERE t.user_id = ?
    `).get(req.user.id);
    if (!tech) return res.status(404).json({ error: 'Profile not found' });
    res.json(tech);
  });

  app.get("/api/technicians", (req: any, res: any) => {
    const { category, search } = req.query;
    let query = `
      SELECT t.*, c.name as category_name 
      FROM technicians t 
      JOIN categories c ON t.category_id = c.id 
      WHERE 1=1
    `;
    const params: any[] = [];
    if (category) {
      query += " AND c.name = ?";
      params.push(category);
    }
    if (search) {
      query += " AND t.full_name LIKE ?";
      params.push(`%${search}%`);
    }
    const techs = db.prepare(query).all(...params);
    res.json(techs);
  });

  app.get("/api/technicians/:id", (req: any, res: any) => {
    const tech: any = db.prepare(`
      SELECT t.*, c.name as category_name 
      FROM technicians t 
      JOIN categories c ON t.category_id = c.id 
      WHERE t.id = ?
    `).get(req.params.id);
    
    if (!tech) return res.status(404).json({ error: 'Technician not found' });

    const experiences = db.prepare('SELECT * FROM experiences WHERE technician_id = ?').all(tech.id);
    const education = db.prepare('SELECT * FROM education WHERE technician_id = ?').all(tech.id);
    const languages = db.prepare('SELECT * FROM languages WHERE technician_id = ?').all(tech.id);
    const contacts = db.prepare('SELECT * FROM contacts WHERE technician_id = ?').get(tech.id);

    res.json({ ...tech, experiences, education, languages, contacts });
  });

  app.post("/api/technicians/profile", authenticate, upload.single('photo'), (req: any, res: any) => {
    const { full_name, category_id, description, availability } = req.body;
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    const existing: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    
    if (existing) {
      db.prepare(`
        UPDATE technicians 
        SET full_name = ?, category_id = ?, description = ?, availability = ?, photo_url = COALESCE(?, photo_url)
        WHERE user_id = ?
      `).run(full_name, category_id, description, availability, photo_url, req.user.id);
      res.json({ message: 'Profile updated' });
    } else {
      db.prepare(`
        INSERT INTO technicians (user_id, full_name, category_id, description, availability, photo_url)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(req.user.id, full_name, category_id, description, availability, photo_url);
      res.json({ message: 'Profile created' });
    }
  });

  // Service Requests
  app.post("/api/services/request", (req: any, res: any) => {
    const { technician_id, client_name, client_phone, address, description } = req.body;
    const result = db.prepare(`
      INSERT INTO service_requests (technician_id, client_name, client_phone, address, description)
      VALUES (?, ?, ?, ?, ?)
    `).run(technician_id, client_name, client_phone, address, description);

    db.prepare(`
      INSERT INTO notifications (technician_id, request_id, message)
      VALUES (?, ?, ?)
    `).run(technician_id, result.lastInsertRowid, `Nova solicitação de ${client_name}`);

    res.json({ message: 'Request submitted' });
  });

  app.get("/api/technicians/me/notifications", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.json([]);
    const notifications = db.prepare(`
      SELECT n.*, s.client_name, s.client_phone, s.address, s.description as service_description
      FROM notifications n
      JOIN service_requests s ON n.request_id = s.id
      WHERE n.technician_id = ?
      ORDER BY n.created_at DESC
    `).all(tech.id);
    res.json(notifications);
  });

  // Admin
  app.get("/api/admin/categories/pending", authenticate, (req: any, res: any) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const categories = db.prepare('SELECT * FROM categories WHERE approved = 0').all();
    res.json(categories);
  });

  app.post("/api/admin/categories/:id/approve", authenticate, (req: any, res: any) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    db.prepare('UPDATE categories SET approved = 1 WHERE id = ?').run(req.params.id);
    res.json({ message: 'Category approved' });
  });

  // Technician Experiences
  app.get("/api/technicians/me/experiences", authenticate, (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    const experiences = db.prepare('SELECT * FROM experiences WHERE technician_id = ?').all(tech.id);
    res.json(experiences);
  });

  app.post("/api/technicians/me/experiences", authenticate, upload.array('photos'), (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    
    const { start_date, end_date, location, description } = req.body;
    const photoUrls = (req.files as any[] || []).map(f => `/uploads/${f.filename}`);
    
    const result = db.prepare(`
      INSERT INTO experiences (technician_id, start_date, end_date, location, description, photos)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(tech.id, start_date, end_date, location, description, JSON.stringify(photoUrls));
    
    res.json({ id: result.lastInsertRowid, message: 'Experience added' });
  });

  app.put("/api/technicians/me/experiences/:id", authenticate, upload.array('photos'), (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.status(400).json({ error: 'Profile not found' });

    const { start_date, end_date, location, description, existing_photos } = req.body;
    const newPhotoUrls = (req.files as any[] || []).map(f => `/uploads/${f.filename}`);
    const currentPhotos = JSON.parse(existing_photos || '[]');
    const finalPhotos = [...currentPhotos, ...newPhotoUrls];

    db.prepare(`
      UPDATE experiences 
      SET start_date = ?, end_date = ?, location = ?, description = ?, photos = ?
      WHERE id = ? AND technician_id = ?
    `).run(start_date, end_date, location, description, JSON.stringify(finalPhotos), req.params.id, tech.id);
    
    res.json({ message: 'Experience updated' });
  });

  app.delete("/api/technicians/me/experiences/:id", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.status(400).json({ error: 'Profile not found' });

    db.prepare('DELETE FROM experiences WHERE id = ? AND technician_id = ?').run(req.params.id, tech.id);
    res.json({ message: 'Experience deleted' });
  });

  // Technician Education
  app.get("/api/technicians/me/education", authenticate, (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    const education = db.prepare('SELECT * FROM education WHERE technician_id = ?').all(tech.id);
    res.json(education);
  });

  app.post("/api/technicians/me/education", authenticate, (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    
    const { degree, institution, start_date, end_date } = req.body;
    const result = db.prepare(`
      INSERT INTO education (technician_id, degree, institution, start_date, end_date)
      VALUES (?, ?, ?, ?, ?)
    `).run(tech.id, degree, institution, start_date, end_date);
    
    res.json({ id: result.lastInsertRowid, message: 'Education added' });
  });

  app.put("/api/technicians/me/education/:id", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.status(400).json({ error: 'Profile not found' });

    const { degree, institution, start_date, end_date } = req.body;
    db.prepare(`
      UPDATE education 
      SET degree = ?, institution = ?, start_date = ?, end_date = ?
      WHERE id = ? AND technician_id = ?
    `).run(degree, institution, start_date, end_date, req.params.id, tech.id);
    
    res.json({ message: 'Education updated' });
  });

  app.delete("/api/technicians/me/education/:id", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.status(400).json({ error: 'Profile not found' });

    db.prepare('DELETE FROM education WHERE id = ? AND technician_id = ?').run(req.params.id, tech.id);
    res.json({ message: 'Education deleted' });
  });

  // Technician Languages
  app.get("/api/technicians/me/languages", authenticate, (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    const languages = db.prepare('SELECT * FROM languages WHERE technician_id = ?').all(tech.id);
    res.json(languages);
  });

  app.post("/api/technicians/me/languages", authenticate, (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      // Create a basic profile if it doesn't exist
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    
    const { language } = req.body;
    if (!language) return res.status(400).json({ error: 'Language is required' });

    const result = db.prepare(`
      INSERT INTO languages (technician_id, language)
      VALUES (?, ?)
    `).run(tech.id, language);
    
    res.json({ id: result.lastInsertRowid, message: 'Language added' });
  });

  app.delete("/api/technicians/me/languages/:id", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.status(400).json({ error: 'Profile not found' });

    db.prepare('DELETE FROM languages WHERE id = ? AND technician_id = ?').run(req.params.id, tech.id);
    res.json({ message: 'Language deleted' });
  });

  // Technician Contacts
  app.get("/api/technicians/me/contacts", authenticate, (req: any, res: any) => {
    const tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) return res.json(null);
    const contacts = db.prepare('SELECT * FROM contacts WHERE technician_id = ?').get(tech.id);
    res.json(contacts);
  });

  app.post("/api/technicians/me/contacts", authenticate, (req: any, res: any) => {
    let tech: any = db.prepare('SELECT id FROM technicians WHERE user_id = ?').get(req.user.id);
    if (!tech) {
      const result = db.prepare('INSERT INTO technicians (user_id, full_name) VALUES (?, ?)').run(req.user.id, req.user.email.split('@')[0]);
      tech = { id: result.lastInsertRowid };
    }
    
    const { phone1, phone2, email, whatsapp } = req.body;
    const existing = db.prepare('SELECT id FROM contacts WHERE technician_id = ?').get(tech.id);
    
    if (existing) {
      db.prepare(`
        UPDATE contacts 
        SET phone1 = ?, phone2 = ?, email = ?, whatsapp = ?
        WHERE technician_id = ?
      `).run(phone1, phone2, email, whatsapp, tech.id);
    } else {
      db.prepare(`
        INSERT INTO contacts (technician_id, phone1, phone2, email, whatsapp)
        VALUES (?, ?, ?, ?, ?)
      `).run(tech.id, phone1, phone2, email, whatsapp);
    }
    
    res.json({ message: 'Contacts updated' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
