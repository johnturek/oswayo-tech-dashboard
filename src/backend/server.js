import express from 'express';
import cors from 'cors';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static frontend in production
if (process.env.NODE_ENV === 'production') {
  import('path').then(({ join }) => {
    app.use(express.static(join(__dirname, 'public')));
    app.get('/', (req, res) => {
      res.sendFile(join(__dirname, 'public', 'index.html'));
    });
  });
}

// Module registry
const modules = new Map();

// Load all modules from /modules directory
async function loadModules() {
  const modulesDir = join(__dirname, 'modules');
  const files = readdirSync(modulesDir).filter(f => f.endsWith('.js'));
  
  for (const file of files) {
    try {
      const module = await import(join(modulesDir, file));
      const name = file.replace('.js', '');
      modules.set(name, module.default || module);
      console.log(`✅ Loaded module: ${name}`);
    } catch (err) {
      console.error(`❌ Failed to load module ${file}:`, err.message);
    }
  }
}

// API Routes
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/v1/modules', (req, res) => {
  const moduleList = Array.from(modules.entries()).map(([name, mod]) => ({
    name,
    displayName: mod.displayName || name,
    description: mod.description || '',
    icon: mod.icon || '📊'
  }));
  res.json(moduleList);
});

app.get('/api/v1/modules/:name/status', async (req, res) => {
  const { name } = req.params;
  const module = modules.get(name);
  
  if (!module) {
    return res.status(404).json({ error: 'Module not found' });
  }
  
  try {
    const status = await module.getStatus();
    res.json({
      module: name,
      timestamp: new Date().toISOString(),
      ...status
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to get module status',
      message: err.message 
    });
  }
});

// Get all module statuses at once
app.get('/api/v1/status', async (req, res) => {
  const results = {};
  
  for (const [name, module] of modules) {
    try {
      results[name] = await module.getStatus();
    } catch (err) {
      results[name] = { 
        healthy: false, 
        error: err.message,
        summary: 'Failed to fetch status'
      };
    }
  }
  
  res.json({
    timestamp: new Date().toISOString(),
    modules: results
  });
});

// Start server
loadModules().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Dashboard API running on port ${PORT}`);
    console.log(`📊 ${modules.size} modules loaded`);
  });
});

// Build info endpoint
app.get('/api/v1/build', (req, res) => {
  res.json({
    commit: process.env.GIT_COMMIT || 'unknown',
    buildTime: process.env.BUILD_TIME || 'unknown'
  });
});
