// ═══════════════════════════════════════════════════════
//  GRÁFICA PRO — Backend Node.js + Express + PostgreSQL
// ═══════════════════════════════════════════════════════
import express from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import pg from 'pg';
const { Pool } = pg;
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import * as XLSX from 'xlsx';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve Vite compiled assets from /dist
app.use(express.static(path.join(__dirname, 'dist')));
// Serve ERP at /caja
app.get('/caja', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'caja', 'index.html'));
});
app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'lax' }
}));

// ── Database Pool ──
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/grafica_pro',
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

// Helper to run queries
async function query(text, params) {
  const res = await pool.query(text, params);
  return res.rows;
}
async function queryOne(text, params) {
  const res = await pool.query(text, params);
  return res.rows[0] || null;
}
async function run(text, params) {
  const res = await pool.query(text, params);
  return res;
}

// ── Database Init ──
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      nombre TEXT, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
      rol TEXT DEFAULT 'operador', color TEXT DEFAULT '#6366f1',
      activo INTEGER DEFAULT 1, created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS clientes (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL, tel TEXT, email TEXT, cuit TEXT,
      direccion TEXT, notas TEXT, comision REAL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS proveedores (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL, rubro TEXT, contacto TEXT, tel TEXT,
      email TEXT, cuit TEXT, direccion TEXT, notas TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS ops (
      id SERIAL PRIMARY KEY,
      numero TEXT UNIQUE, estado TEXT DEFAULT 'Presupuestado',
      descripcion TEXT, cliente_id INTEGER, comision_id INTEGER,
      sustrato TEXT, gramaje TEXT, formato TEXT, terminacion TEXT,
      impresion TEXT DEFAULT 'color', faz TEXT DEFAULT 'simple',
      estado_archivo TEXT DEFAULT 'listo', forma_entrega TEXT DEFAULT 'retira',
      urgencia TEXT DEFAULT 'normal', cantidad INTEGER DEFAULT 1,
      precio REAL DEFAULT 0, es_promo INTEGER DEFAULT 0,
      sena REAL DEFAULT 0, metodo_sena TEXT,
      fecha_entrega TEXT, notas TEXT, diseno_ok INTEGER DEFAULT 0,
      usuario TEXT, creado_por TEXT, modificado_por TEXT,
      comision_mp REAL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS movimientos (
      id SERIAL PRIMARY KEY,
      fecha TEXT, hora TEXT, tipo TEXT, descripcion TEXT,
      monto REAL DEFAULT 0, cliente_id INTEGER, proveedor_id INTEGER,
      op_id INTEGER, metodo_pago TEXT, nota TEXT,
      vencimiento TEXT, cobrado INTEGER DEFAULT 0,
      usuario TEXT, comision_mp REAL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS pagos_op (
      id SERIAL PRIMARY KEY,
      op_id INTEGER NOT NULL, tipo TEXT DEFAULT 'cobro',
      monto REAL DEFAULT 0, metodo_pago TEXT,
      fecha TEXT, descripcion TEXT, usuario TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS eventos (
      id SERIAL PRIMARY KEY,
      titulo TEXT NOT NULL, tipo TEXT DEFAULT 'pago',
      fecha TEXT, monto REAL DEFAULT 0, notas TEXT,
      repetir INTEGER DEFAULT 0, solo_admin INTEGER DEFAULT 0,
      usuario TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS personal (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL, rol TEXT, sueldo REAL DEFAULT 0,
      dia_pago INTEGER DEFAULT 1, tel TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS adelantos (
      id SERIAL PRIMARY KEY,
      personal_id INTEGER NOT NULL, monto REAL DEFAULT 0,
      fecha TEXT, nota TEXT, usuario TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS stock (
      id SERIAL PRIMARY KEY,
      nombre TEXT NOT NULL, unidad TEXT,
      cantidad REAL DEFAULT 0, minimo REAL DEFAULT 0,
      maximo REAL DEFAULT 0, nota TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS opciones (
      id SERIAL PRIMARY KEY,
      clave TEXT UNIQUE NOT NULL, valor TEXT
    );
    CREATE TABLE IF NOT EXISTS negocio (
      id INTEGER PRIMARY KEY,
      nombre TEXT, cuit TEXT, direccion TEXT, tel TEXT,
      email TEXT, pie_recibo TEXT
    );
    CREATE TABLE IF NOT EXISTS cierres (
      id SERIAL PRIMARY KEY,
      fecha TEXT NOT NULL, datos TEXT,
      notas TEXT, saldo_inicial REAL DEFAULT 0,
      cerrado_por TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS actividad (
      id SERIAL PRIMARY KEY,
      tipo TEXT, descripcion TEXT, detalle TEXT,
      usuario TEXT, fecha TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS categorias_producto (
      id SERIAL PRIMARY KEY,
      nombre TEXT UNIQUE NOT NULL,
      slug TEXT, tipo TEXT DEFAULT 'simple'
    );
    CREATE TABLE IF NOT EXISTS productos (
      id SERIAL PRIMARY KEY,
      categoria_id INTEGER REFERENCES categorias_producto(id),
      nombre TEXT NOT NULL,
      precio_usd REAL DEFAULT 0,
      tiempo_entrega TEXT,
      demanda INTEGER DEFAULT 5,
      especificaciones TEXT,
      activo INTEGER DEFAULT 1,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS configuracion (
      id INTEGER PRIMARY KEY DEFAULT 1,
      valor_dolar_blue REAL DEFAULT 1000,
      porcentaje_ganancia REAL DEFAULT 15,
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS ordenes_pedido (
      id SERIAL PRIMARY KEY,
      cliente_id INTEGER REFERENCES clientes(id),
      producto_id INTEGER REFERENCES productos(id),
      cantidad INTEGER DEFAULT 1,
      variables_elegidas JSONB,
      precio_final_ars REAL,
      estado TEXT DEFAULT 'Pendiente',
      op_id INTEGER,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS ordenes_web (
      id SERIAL PRIMARY KEY,
      mp_preference_id TEXT,
      mp_payment_id TEXT,
      mp_status TEXT DEFAULT 'pending',
      items JSONB NOT NULL,
      total_ars REAL DEFAULT 0,
      cliente_nombre TEXT,
      cliente_email TEXT,
      cliente_telefono TEXT,
      op_id INTEGER,
      estado TEXT DEFAULT 'pendiente',
      notas TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // ── MIGRACIONES (Asegurar que las columnas existan si la tabla ya estaba creada) ──
  try {
    console.log('🛠️ Corriendo migraciones de esquema...');
    await run('ALTER TABLE categorias_producto ADD COLUMN IF NOT EXISTS slug TEXT');
    await run('ALTER TABLE categorias_producto ADD COLUMN IF NOT EXISTS tipo TEXT DEFAULT \'simple\'');
    await run('ALTER TABLE productos ADD COLUMN IF NOT EXISTS precio_usd REAL DEFAULT 0');
    await run('ALTER TABLE productos ADD COLUMN IF NOT EXISTS tiempo_entrega TEXT');
    await run('ALTER TABLE productos ADD COLUMN IF NOT EXISTS demanda INTEGER DEFAULT 5');
    await run('ALTER TABLE productos ADD COLUMN IF NOT EXISTS especificaciones TEXT');
    await run('ALTER TABLE productos ADD COLUMN IF NOT EXISTS activo INTEGER DEFAULT 1');
    await run('ALTER TABLE clientes ADD COLUMN IF NOT EXISTS nombre_empresa TEXT');
    await run('ALTER TABLE clientes ADD COLUMN IF NOT EXISTS telefono_whatsapp TEXT');
    try { await pool.query('ALTER TABLE ops ADD COLUMN comision_mp REAL DEFAULT 0'); console.log('✅ Column comision_mp added to ops'); } catch(e){}
    try { await pool.query('ALTER TABLE movimientos ADD COLUMN comision_mp REAL DEFAULT 0'); console.log('✅ Column comision_mp added to movimientos'); } catch(e){}
    
    // Data Cleanup: Calcular comisiones para movimientos de MP existentes que estén en 0
    await pool.query(`UPDATE movimientos SET comision_mp = monto * 0.055 
      WHERE (metodo_pago IN ('mp', 'mercado_pago', 'MP/QR')) AND (comision_mp IS NULL OR comision_mp = 0)`);
    console.log('✅ Cleanup de comisiones MP completado.');
    
    console.log('✅ Migraciones completadas.');
  } catch (err) {
    console.warn('⚠️ Error en migraciones (algunas columnas pueden ya existir):', err.message);
  }

  // Create default admin if no users exist
  const count = await queryOne('SELECT COUNT(*) as c FROM usuarios');
  if (parseInt(count.c) === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    await run('INSERT INTO usuarios (nombre, username, password, rol, color) VALUES ($1,$2,$3,$4,$5)',
      ['Admin', 'admin', hash, 'admin', '#c0410e']);
    console.log('✅ Usuario admin creado (admin / admin123)');
  }

  // Default options
  const optCount = await queryOne('SELECT COUNT(*) as c FROM opciones');
  if (parseInt(optCount.c) === 0) {
    const defaults = {
      sustratos: JSON.stringify(['Papel obra','Papel ilustración','Vegetal','Bond','Satinado','Lona front','Lona back','Vinilo']),
      gramajes: JSON.stringify(['75g','90g','115g','150g','200g','250g','300g','350g','400g','500g']),
      formatos: JSON.stringify(['A3','A4','A5','A6','Carta','Oficio','9x5cm','8.5x5.5cm','100x70cm','Personalizado']),
      terminaciones: JSON.stringify(['Sin terminación','Plastificado mate','Plastificado brillo','Barniz UV','Troquelado','Encuadernado espiral','Encuadernado anillado','Con ojetillos']),
    };
    for (const [k, v] of Object.entries(defaults)) {
      await run('INSERT INTO opciones (clave, valor) VALUES ($1,$2)', [k, v]);
    }
    console.log('✅ Opciones iniciales creadas');
  }

  // Default negocio
  const bizCount = await queryOne('SELECT COUNT(*) as c FROM negocio');
  if (parseInt(bizCount.c) === 0) {
    await run('INSERT INTO negocio (id, nombre, cuit, direccion, tel, email, pie_recibo) VALUES (1,$1,$2,$3,$4,$5,$6)',
      ['Gráfica Pro', '', '', '', '', 'Gracias por su compra']);
  }

  // ── Auto-seed v2 desde seed_v2.json si la tabla productos está vacía ──
  const prodCount = await queryOne('SELECT COUNT(*) as c FROM productos');
  console.log(`📊 Productos en DB: ${prodCount.c}`);
  if (parseInt(prodCount.c) === 0) {
    const seedPath = path.join(__dirname, 'seed_v2.json');
    if (fs.existsSync(seedPath)) {
      console.log('📦 Base de datos vacía — sembrando desde seed_v2.json...');
      try {
        const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
        
        // 1. Config
        if (seedData.config) {
          await run('INSERT INTO configuracion (id, valor_dolar_blue, porcentaje_ganancia) VALUES (1, $1, $2) ON CONFLICT (id) DO UPDATE SET valor_dolar_blue = $1, porcentaje_ganancia = $2', 
            [seedData.config.valor_dolar_blue, seedData.config.porcentaje_ganancia]);
        }

        // 2. Categorías
        for (const cat of seedData.categorias) {
          await run('INSERT INTO categorias_producto (id, nombre, slug, tipo) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO UPDATE SET nombre=EXCLUDED.nombre, slug=EXCLUDED.slug, tipo=EXCLUDED.tipo', 
            [cat.id, cat.nombre, cat.slug, cat.tipo]);
        }

        // 3. Productos
        let pCount = 0;
        for (const prod of seedData.productos) {
          await run(`INSERT INTO productos (categoria_id, nombre, precio_usd, tiempo_entrega, demanda, especificaciones, activo) 
                    VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [prod.categoria_id, prod.nombre, prod.precio_usd, prod.tiempo_entrega, prod.demanda, prod.especificaciones, prod.activo]);
          pCount++;
        }
        console.log(`✅ Base de datos v2 poblada: ${seedData.categorias.length} categorías, ${pCount} productos.`);
      } catch (err) {
        console.error('❌ Error sembrando seed_v2.json:', err.message);
        console.error(err.stack);
      }
    } else {
      console.warn('⚠️ seed_v2.json NO encontrado en path:', seedPath);
    }
  }

  // Sincronización inicial del dólar al arrancar
  await syncDolar();
}

async function syncDolar() {
  try {
    console.log('🔄 Sincronizando Dólar Blue (dolarapi.com)...');
    const response = await fetch('https://dolarapi.com/v1/dolares/blue');
    const data = await response.json();
    const blue = data.venta;
    await run('INSERT INTO configuracion (id, valor_dolar_blue, updated_at) VALUES (1, $1, NOW()) ON CONFLICT (id) DO UPDATE SET valor_dolar_blue = $1, updated_at = NOW()', [blue]);
    console.log(`💵 Dólar Blue actualizado: $${blue}`);
    return blue;
  } catch (e) {
    console.error('❌ Error sincronizando dólar:', e.message);
    return null;
  }
}

// ── Helpers ──
function requireAuth(req, res) {
  if (!req.session.userId) { res.status(401).json({ error: 'No autenticado' }); return false; }
  return true;
}
async function log(tipo, desc, usuario, detalle = '') {
  await run('INSERT INTO actividad (tipo, descripcion, detalle, usuario) VALUES ($1,$2,$3,$4)', [tipo, desc, detalle, usuario]);
}
async function nextOPNumero() {
  const year = new Date().getFullYear();
  // Buscamos el número más alto directamente para evitar problemas de secuencia
  const res = await pool.query("SELECT numero FROM ops WHERE numero LIKE $1", [`OP-${year}-%`]);
  if (res.rows.length === 0) return `OP-${year}-0001`;
  
  let max = 0;
  res.rows.forEach(r => {
    const parts = r.numero.split('-');
    if (parts.length === 3) {
      const num = parseInt(parts[2]);
      if (!isNaN(num) && num > max) max = num;
    }
  });
  
  const next = max + 1;
  return `OP-${year}-${String(next).padStart(4, '0')}`;
}
function today() { return new Date().toISOString().split('T')[0]; }
function nowTime() { return new Date().toTimeString().slice(0, 5); }

// ── Diagnostic Endpoint ──
app.get('/api/status', async (req, res) => {
  try {
    const pCount = await queryOne('SELECT COUNT(*) as c FROM productos');
    const cCount = await queryOne('SELECT COUNT(*) as c FROM categorias_producto');
    const uCount = await queryOne('SELECT COUNT(*) as c FROM usuarios');
    const config = await queryOne('SELECT * FROM configuracion WHERE id = 1');
    const seedExists = fs.existsSync(path.join(__dirname, 'seed_v2.json'));
    
    res.json({
      ok: true,
      tables: {
        productos: parseInt(pCount.c),
        categorias: parseInt(cCount.c),
        usuarios: parseInt(uCount.c)
      },
      config,
      seedFile: seedExists,
      dirname: __dirname,
      nodeVersion: process.version
    });
  } catch (err) {
    res.json({ ok: false, error: err.message });
  }
});

// ── Dolar Sync Endpoint (fuerza actualización) ──
app.get('/api/sync_dolar', async (req, res) => {
  const blue = await syncDolar();
  if (blue) res.json({ ok: true, valor_dolar_blue: blue });
  else res.status(500).json({ error: 'Error al sincronizar dólar' });
});

// ── DEBUG SEED ENDPOINT (fuerza re-importación desde JSON) ──
app.get('/api/seed', async (req, res) => {
  try {
    const seedPath = path.join(__dirname, 'seed_v2.json');
    if (!fs.existsSync(seedPath)) return res.json({ error: 'seed_v2.json no encontrado' });
    
    const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    
    await run('DELETE FROM ordenes_pedido');
    await run('DELETE FROM productos');
    await run('DELETE FROM categorias_producto');
    
    // Sembrar de nuevo
    for (const cat of seedData.categorias) {
      await run('INSERT INTO categorias_producto (id, nombre, slug, tipo) VALUES ($1, $2, $3, $4)', [cat.id, cat.nombre, cat.slug, cat.tipo]);
    }
    for (const prod of seedData.productos) {
      await run(`INSERT INTO productos (categoria_id, nombre, precio_usd, tiempo_entrega, demanda, especificaciones, activo) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [prod.categoria_id, prod.nombre, prod.precio_usd, prod.tiempo_entrega, prod.demanda, prod.especificaciones, prod.activo]);
    }
    
    res.json({ ok: true, categorias: seedData.categorias.length, productos: seedData.productos.length });
  } catch (err) {
    res.json({ error: err.message, stack: err.stack });
  }
});

// ── API Router ──
app.all('/api', async (req, res) => {
  const action = req.query.action;
  if (!action) return res.status(400).json({ error: 'Falta action' });

  // Public actions
  if (action === 'login') return handleLogin(req, res);
  if (action === 'catalogo_get') return handleCatalogoGet(req, res);

  // Auth required
  if (!requireAuth(req, res)) return;

  const user = await queryOne('SELECT * FROM usuarios WHERE id = $1', [req.session.userId]);
  if (!user) return res.status(401).json({ error: 'Usuario no encontrado' });
  req.user = user;

  const handlers = {
    me: handleMe, logout: handleLogout,
    movimientos_get: handleMovimientosGet, resumen_get: handleResumenGet,
    movimiento_add: handleMovimientoAdd, movimiento_del: handleMovimientoDel,
    movimiento_cobrar: handleMovimientoCobrar,
    ops_get: handleOPsGet, op_save: handleOPSave, op_estado: handleOPEstado,
    op_del: handleOPDel, op_pago: handleOPPago, 'op_diseño': handleOPDiseno,
    clientes_get: handleClientesGet, cliente_save: handleClienteSave, cliente_del: handleClienteDel,
    proveedores_get: handleProveedoresGet, proveedor_save: handleProveedorSave, proveedor_del: handleProveedorDel,
    eventos_get: handleEventosGet, evento_save: handleEventoSave,
    personal_get: handlePersonalGet, personal_save: handlePersonalSave,
    personal_del: handlePersonalDel, adelanto_add: handleAdelantoAdd,
    stock_get: handleStockGet, stock_save: handleStockSave, stock_ajustar: handleStockAjustar,
    opciones_get: handleOpcionesGet, opciones_save: handleOpcionesSave,
    catalogo_get: handleCatalogoGet,
    catalogo_admin_get: handleCatalogoGet,
    negocio_get: handleNegocioGet, negocio_save: handleNegocioSave,
    usuarios_get: handleUsuariosGet, usuario_save: handleUsuarioSave, usuario_del: handleUsuarioDel,
    cierre_preview: handleCierrePreview, cierre_guardar: handleCierreGuardar,
    cierres_historial: handleCierresHistorial,
    stats_get: handleStatsGet, actividad_get: handleActividadGet,
  };

  const handler = handlers[action];
  if (!handler) return res.status(400).json({ error: `Acción desconocida: ${action}` });
  try { await handler(req, res); } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// ═══ AUTH ═══
async function handleLogin(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Faltan credenciales' });
  const user = await queryOne('SELECT * FROM usuarios WHERE username = $1 AND activo = 1', [username]);
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Credenciales inválidas' });
  req.session.userId = user.id;
  req.session.csrf = crypto.randomBytes(16).toString('hex');
  await log('login', `Login: ${user.username}`, user.username);
  res.json({ user: user.username, rol: user.rol, csrf: req.session.csrf });
}
function handleMe(req, res) {
  req.session.csrf = req.session.csrf || crypto.randomBytes(16).toString('hex');
  res.json({ autenticado: true, user: req.user.username, rol: req.user.rol, csrf: req.session.csrf });
}
function handleLogout(req, res) {
  req.session.destroy();
  res.json({ ok: true });
}

// ═══ CAJA ═══
async function handleMovimientosGet(req, res) {
  const fecha = req.body.fecha || today();
  const rows = await query(`
    SELECT m.*, c.nombre as cliente_nombre, p.nombre as proveedor_nombre,
           o.numero as op_numero
    FROM movimientos m
    LEFT JOIN clientes c ON m.cliente_id = c.id
    LEFT JOIN proveedores p ON m.proveedor_id = p.id
    LEFT JOIN ops o ON m.op_id = o.id
    WHERE m.fecha = $1 ORDER BY m.id DESC
  `, [fecha]);
  res.json(rows);
}

async function handleResumenGet(req, res) {
  const fecha = req.body.fecha || today();
  const rows = await query(`
    SELECT 
      tipo, 
      CASE WHEN metodo_pago IN ('mp', 'mercado_pago', 'MP/QR') THEN 'mp' ELSE metodo_pago END as metodo_pago,
      SUM(monto) as total, 
      COALESCE(SUM(comision_mp), 0) as total_comision 
    FROM movimientos 
    WHERE fecha = $1 AND (cobrado = 0 OR tipo != 'pendiente') 
    GROUP BY tipo, 2
  `, [fecha]);
  const opsActivas = await queryOne("SELECT COUNT(*) as c FROM ops WHERE estado NOT IN ('Entregado')");
  const cierre = await queryOne("SELECT * FROM cierres WHERE fecha = $1", [fecha]);
  res.json({ fecha, rows, ops_activas: parseInt(opsActivas.c), cierre });
}

async function handleMovimientoAdd(req, res) {
  const b = req.body;
  const r = await pool.query(`INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, cliente_id, proveedor_id, op_id, metodo_pago, nota, vencimiento, usuario)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
    [b.fecha, b.hora, b.tipo, b.descripcion, b.monto || 0,
    b.cliente_id || null, b.proveedor_id || null, b.op_id || null,
    b.metodo_pago || null, b.nota || null, b.vencimiento || null, req.user.username]);
  await log('movimiento', `${b.tipo}: ${b.descripcion} ($${b.monto})`, req.user.username);
  res.json({ ok: true, id: r.rows[0].id });
}

async function handleMovimientoDel(req, res) {
  await run('DELETE FROM movimientos WHERE id = $1', [req.body.id]);
  res.json({ ok: true });
}

async function handleMovimientoCobrar(req, res) {
  await run("UPDATE movimientos SET cobrado = 1, tipo = 'cobro' WHERE id = $1", [req.body.id]);
  res.json({ ok: true });
}

// ═══ OPs ═══
async function handleOPsGet(req, res) {
  const estado = req.body.estado || 'todos';
  let q = `SELECT o.*, c.nombre as cliente_nombre, c.tel as cliente_tel,
    COALESCE((SELECT SUM(monto) FROM pagos_op WHERE op_id = o.id), 0) + COALESCE(o.sena, 0) as total_cobrado
    FROM ops o LEFT JOIN clientes c ON o.cliente_id = c.id`;
  const params = [];
  if (estado !== 'todos') {
    q += ' WHERE o.estado = $1';
    params.push(estado);
  }
  q += ' ORDER BY o.id DESC';
  res.json(await query(q, params));
}

async function handleOPSave(req, res) {
  const b = req.body;
  if (b.id) {
    await run(`UPDATE ops SET estado=$1, descripcion=$2, cliente_id=$3, comision_id=$4,
      sustrato=$5, gramaje=$6, formato=$7, terminacion=$8, impresion=$9, faz=$10,
      estado_archivo=$11, forma_entrega=$12, urgencia=$13, cantidad=$14, precio=$15, es_promo=$16,
      sena=$17, metodo_sena=$18, fecha_entrega=$19, notas=$20, modificado_por=$21, updated_at=NOW()
      WHERE id=$22`,
      [b.estado, b.descripcion, b.cliente_id||null, b.comision_id||null,
      b.sustrato||null, b.gramaje||null, b.formato||null, b.terminacion||null,
      b.impresion||'color', b.faz||'simple', b.estado_archivo||'listo',
      b.forma_entrega||'retira', b.urgencia||'normal', b.cantidad||1,
      b.precio||0, b.es_promo||0, b.sena||0, b.metodo_sena||null,
      b.fecha_entrega||null, b.notas||null, req.user.username, b.id]);
    await log('op_edita', `OP editada: ${b.descripcion}`, req.user.username);
    res.json({ ok: true });
  } else {
    const numero = await nextOPNumero();
    const r = await pool.query(`INSERT INTO ops (numero, estado, descripcion, cliente_id, comision_id,
      sustrato, gramaje, formato, terminacion, impresion, faz, estado_archivo,
      forma_entrega, urgencia, cantidad, precio, es_promo, sena, metodo_sena,
      fecha_entrega, notas, usuario, creado_por)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23) RETURNING id`,
      [numero, b.estado||'Presupuestado', b.descripcion,
      b.cliente_id||null, b.comision_id||null,
      b.sustrato||null, b.gramaje||null, b.formato||null, b.terminacion||null,
      b.impresion||'color', b.faz||'simple', b.estado_archivo||'listo',
      b.forma_entrega||'retira', b.urgencia||'normal', b.cantidad||1,
      b.precio||0, b.es_promo||0, b.sena||0, b.metodo_sena||null,
      b.fecha_entrega||null, b.notas||null, req.user.username, req.user.username]);
    const opId = r.rows[0].id;
    if ((b.sena || 0) > 0) {
      await run('INSERT INTO pagos_op (op_id, tipo, monto, metodo_pago, fecha, descripcion, usuario) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [opId, 'pedido', b.sena, b.metodo_sena||null, today(), `Seña ${numero}`, req.user.username]);
      await run('INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, cliente_id, op_id, metodo_pago, usuario) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [today(), nowTime(), 'pedido', b.descripcion, b.sena, b.cliente_id||null, opId, b.metodo_sena||null, req.user.username]);
    }
    await log('op_nueva', `Nueva OP ${numero}: ${b.descripcion}`, req.user.username);
    res.json({ ok: true, id: opId, numero });
  }
}

async function handleOPEstado(req, res) {
  const { id, estado } = req.body;
  await run('UPDATE ops SET estado = $1, modificado_por = $2, updated_at = NOW() WHERE id = $3',
    [estado, req.user.username, id]);
  await log('op_estado', `OP #${id} → ${estado}`, req.user.username);
  res.json({ ok: true });
}

async function handleOPDel(req, res) {
  await run('DELETE FROM pagos_op WHERE op_id = $1', [req.body.id]);
  await run('DELETE FROM movimientos WHERE op_id = $1', [req.body.id]);
  await run('DELETE FROM ops WHERE id = $1', [req.body.id]);
  res.json({ ok: true });
}

async function handleOPPago(req, res) {
  const b = req.body;
  await run('INSERT INTO pagos_op (op_id, tipo, monto, metodo_pago, fecha, descripcion, usuario) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [b.op_id, b.tipo||'cobro', b.monto, b.metodo_pago||null, b.fecha||today(), b.descripcion||'', req.user.username]);
  const op = await queryOne('SELECT * FROM ops WHERE id = $1', [b.op_id]);
  await run('INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, cliente_id, op_id, metodo_pago, usuario) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [b.fecha||today(), nowTime(), b.tipo||'cobro', b.descripcion || `${b.tipo||'Cobro'} ${op?.numero||''}`, b.monto,
    op?.cliente_id||null, b.op_id, b.metodo_pago||null, req.user.username]);
  const totalCobrado = await queryOne('SELECT COALESCE(SUM(monto),0) as total FROM pagos_op WHERE op_id = $1', [b.op_id]);
  const saldo = (op?.precio||0) - (parseFloat(totalCobrado.total)||0) - (op?.sena||0);
  await log('movimiento', `${b.tipo||'Cobro'} OP ${op?.numero}: $${b.monto}`, req.user.username);
  res.json({ ok: true, saldo_restante: Math.max(0, saldo) });
}

async function handleOPDiseno(req, res) {
  await run('UPDATE ops SET diseno_ok = $1 WHERE id = $2', [req.body.diseño_ok ?? req.body.diseno_ok, req.body.id]);
  res.json({ ok: true });
}

// ═══ CLIENTES ═══
async function handleClientesGet(req, res) {
  const rows = await query(`SELECT c.*,
    (SELECT COUNT(*) FROM ops WHERE cliente_id = c.id) as total_ops,
    (SELECT COALESCE(SUM(precio),0) FROM ops WHERE cliente_id = c.id) as total_facturado
    FROM clientes c ORDER BY c.nombre`);
  res.json(rows);
}
async function handleClienteSave(req, res) {
  const b = req.body;
  if (b.id) {
    await run('UPDATE clientes SET nombre=$1, tel=$2, email=$3, cuit=$4, direccion=$5, notas=$6, comision=$7 WHERE id=$8',
      [b.nombre, b.tel||null, b.email||null, b.cuit||null, b.direccion||null, b.notas||null, b.comision||0, b.id]);
  } else {
    await run('INSERT INTO clientes (nombre, tel, email, cuit, direccion, notas, comision) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [b.nombre, b.tel||null, b.email||null, b.cuit||null, b.direccion||null, b.notas||null, b.comision||0]);
  }
  await log('cliente', `Cliente: ${b.nombre}`, req.user.username);
  res.json({ ok: true });
}
async function handleClienteDel(req, res) {
  await run('DELETE FROM clientes WHERE id = $1', [req.body.id]);
  res.json({ ok: true });
}

// ═══ PROVEEDORES ═══
async function handleProveedoresGet(req, res) {
  res.json(await query('SELECT * FROM proveedores ORDER BY nombre'));
}
async function handleProveedorSave(req, res) {
  const b = req.body;
  if (b.id) {
    await run('UPDATE proveedores SET nombre=$1, rubro=$2, contacto=$3, tel=$4, email=$5, cuit=$6, direccion=$7, notas=$8 WHERE id=$9',
      [b.nombre, b.rubro||null, b.contacto||null, b.tel||null, b.email||null, b.cuit||null, b.direccion||null, b.notas||null, b.id]);
  } else {
    await run('INSERT INTO proveedores (nombre, rubro, contacto, tel, email, cuit, direccion, notas) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [b.nombre, b.rubro||null, b.contacto||null, b.tel||null, b.email||null, b.cuit||null, b.direccion||null, b.notas||null]);
  }
  res.json({ ok: true });
}
async function handleProveedorDel(req, res) {
  await run('DELETE FROM proveedores WHERE id = $1', [req.body.id]);
  res.json({ ok: true });
}

// ═══ CALENDARIO ═══
async function handleEventosGet(req, res) {
  const isAdmin = req.user.rol === 'admin';
  let q = 'SELECT * FROM eventos';
  if (!isAdmin) q += ' WHERE solo_admin = 0';
  q += ' ORDER BY fecha';
  res.json(await query(q));
}
async function handleEventoSave(req, res) {
  const b = req.body;
  if (b.id) {
    await run('UPDATE eventos SET titulo=$1, tipo=$2, fecha=$3, monto=$4, notas=$5, repetir=$6, solo_admin=$7, usuario=$8 WHERE id=$9',
      [b.titulo, b.tipo, b.fecha, b.monto||0, b.notas||null, b.repetir||0, b.solo_admin||0, req.user.username, b.id]);
  } else {
    await run('INSERT INTO eventos (titulo, tipo, fecha, monto, notas, repetir, solo_admin, usuario) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [b.titulo, b.tipo, b.fecha, b.monto||0, b.notas||null, b.repetir||0, b.solo_admin||0, req.user.username]);
  }
  res.json({ ok: true });
}

// ═══ PERSONAL ═══
async function handlePersonalGet(req, res) {
  const rows = await query('SELECT * FROM personal ORDER BY nombre');
  const now = new Date();
  const mesActual = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  for (const p of rows) {
    const adel = await queryOne("SELECT COALESCE(SUM(monto),0) as total FROM adelantos WHERE personal_id = $1 AND fecha LIKE $2", [p.id, mesActual+'%']);
    p.adelanto_mes = parseFloat(adel.total);
  }
  res.json(rows);
}
async function handlePersonalSave(req, res) {
  const b = req.body;
  if (b.id) {
    await run('UPDATE personal SET nombre=$1, rol=$2, sueldo=$3, dia_pago=$4, tel=$5 WHERE id=$6',
      [b.nombre, b.rol||null, b.sueldo||0, b.dia_pago||1, b.tel||null, b.id]);
  } else {
    await run('INSERT INTO personal (nombre, rol, sueldo, dia_pago, tel) VALUES ($1,$2,$3,$4,$5)',
      [b.nombre, b.rol||null, b.sueldo||0, b.dia_pago||1, b.tel||null]);
  }
  res.json({ ok: true });
}
async function handlePersonalDel(req, res) {
  await run('DELETE FROM adelantos WHERE personal_id = $1', [req.body.id]);
  await run('DELETE FROM personal WHERE id = $1', [req.body.id]);
  res.json({ ok: true });
}
async function handleAdelantoAdd(req, res) {
  const b = req.body;
  await run('INSERT INTO adelantos (personal_id, monto, fecha, nota, usuario) VALUES ($1,$2,$3,$4,$5)',
    [b.personal_id, b.monto, b.fecha||today(), b.nota||null, req.user.username]);
  const pers = await queryOne('SELECT nombre FROM personal WHERE id = $1', [b.personal_id]);
  await run('INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, usuario) VALUES ($1,$2,$3,$4,$5,$6)',
    [b.fecha||today(), nowTime(), 'gasto', `Adelanto: ${pers?.nombre||''}`, b.monto, req.user.username]);
  res.json({ ok: true });
}

// ═══ STOCK ═══
async function handleStockGet(req, res) {
  res.json(await query('SELECT * FROM stock ORDER BY nombre'));
}
async function handleStockSave(req, res) {
  const b = req.body;
  if (b.id) {
    await run('UPDATE stock SET nombre=$1, unidad=$2, cantidad=$3, minimo=$4, maximo=$5, nota=$6 WHERE id=$7',
      [b.nombre, b.unidad||null, b.cantidad||0, b.minimo||0, b.maximo||0, b.nota||null, b.id]);
  } else {
    await run('INSERT INTO stock (nombre, unidad, cantidad, minimo, maximo, nota) VALUES ($1,$2,$3,$4,$5,$6)',
      [b.nombre, b.unidad||null, b.cantidad||0, b.minimo||0, b.maximo||0, b.nota||null]);
  }
  res.json({ ok: true });
}
async function handleStockAjustar(req, res) {
  await run('UPDATE stock SET cantidad = $1 WHERE id = $2', [req.body.cantidad, req.body.id]);
  res.json({ ok: true });
}

// ═══ CONFIG ═══
async function handleOpcionesGet(req, res) {
  const rows = await query('SELECT * FROM opciones');
  const result = {};
  rows.forEach(r => { try { result[r.clave] = JSON.parse(r.valor); } catch { result[r.clave] = r.valor; } });
  res.json(result);
}
async function handleOpcionesSave(req, res) {
  const b = req.body;
  for (const [k, v] of Object.entries(b)) {
    const val = typeof v === 'string' ? v : JSON.stringify(v);
    await run(`INSERT INTO opciones (clave, valor) VALUES ($1, $2)
      ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor`, [k, val]);
  }
  res.json({ ok: true });
}
async function handleNegocioGet(req, res) {
  const biz = await queryOne('SELECT * FROM negocio WHERE id = 1');
  res.json(biz || {});
}
async function handleNegocioSave(req, res) {
  const b = req.body;
  await run('UPDATE negocio SET nombre=$1, cuit=$2, direccion=$3, tel=$4, email=$5, pie_recibo=$6 WHERE id=1',
    [b.nombre||'', b.cuit||'', b.direccion||'', b.tel||'', b.email||'', b.pie_recibo||'']);
  res.json({ ok: true });
}
async function handleUsuariosGet(req, res) {
  res.json(await query('SELECT id, nombre, username, rol, color, activo, created_at FROM usuarios ORDER BY id'));
}
async function handleUsuarioSave(req, res) {
  const b = req.body;
  if (b.id) {
    if (b.password) {
      const hash = bcrypt.hashSync(b.password, 10);
      await run('UPDATE usuarios SET nombre=$1, username=$2, password=$3, rol=$4, color=$5, activo=$6 WHERE id=$7',
        [b.nombre||'', b.username, hash, b.rol||'operador', b.color||'#6366f1', b.activo??1, b.id]);
    } else {
      await run('UPDATE usuarios SET nombre=$1, username=$2, rol=$3, color=$4, activo=$5 WHERE id=$6',
        [b.nombre||'', b.username, b.rol||'operador', b.color||'#6366f1', b.activo??1, b.id]);
    }
  } else {
    if (!b.password) return res.status(400).json({ error: 'Contraseña obligatoria para nuevo usuario' });
    const hash = bcrypt.hashSync(b.password, 10);
    await run('INSERT INTO usuarios (nombre, username, password, rol, color, activo) VALUES ($1,$2,$3,$4,$5,$6)',
      [b.nombre||'', b.username, hash, b.rol||'operador', b.color||'#6366f1', b.activo??1]);
  }
  res.json({ ok: true });
}
async function handleUsuarioDel(req, res) {
  await run('DELETE FROM usuarios WHERE id = $1', [req.body.id]);
  res.json({ ok: true });
}

// ═══ CATÁLOGO ═══
async function handleCatalogoGet(req, res) {
  try {
    const config = await queryOne('SELECT valor_dolar_blue, porcentaje_ganancia FROM configuracion WHERE id=1');
    const blue = config ? Number(config.valor_dolar_blue) : 1000;
    const margin = config ? Number(config.porcentaje_ganancia) / 100 : 0.3;

    let rows;
    if (req.query.action === 'catalogo_admin_get') {
      rows = await query(`
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p 
        LEFT JOIN categorias_producto c ON p.categoria_id = c.id
        ORDER BY p.categoria_id, p.nombre
      `);
    } else {
      rows = await query(`
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p 
        LEFT JOIN categorias_producto c ON p.categoria_id = c.id
        WHERE p.activo = 1
      `);
    }

    const formatted = rows.map(p => {
      const pUsd = Number(p.precio_usd || 0);
      const arsExact = pUsd * blue * (1 + margin);
      const finalArs = Math.round(arsExact / 10) * 10;
      
      const isPack = p.nombre.toLowerCase().includes('pack');
      
      return {
        id: p.id,
        name: p.nombre,
        category: p.categoria_nombre || 'General',
        price: finalArs,
        specs: p.especificaciones,
        leadTime: p.tiempo_entrega,
        format: isPack ? 'Pack' : 'Individual',
        isPack: isPack,
        price_usd: p.precio_usd // para transparencia
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error('Error obteniendo catálogo de la DB:', error);
    res.status(500).json({ error: 'Error interno de catálogo' });
  }
}

// ═══ CIERRES ═══
async function handleCierrePreview(req, res) {
  const fecha = req.body.fecha || today();
  const movs = await query(`
    SELECT 
      tipo, 
      CASE WHEN metodo_pago IN ('mp', 'mercado_pago', 'MP/QR') THEN 'mp' ELSE metodo_pago END as metodo_pago,
      SUM(monto) as total, 
      COALESCE(SUM(comision_mp), 0) as total_comision, 
      COUNT(*) as cantidad
    FROM movimientos 
    WHERE fecha = $1 
    GROUP BY tipo, 2
  `, [fecha]);
  const existing = await queryOne('SELECT * FROM cierres WHERE fecha = $1', [fecha]);
  res.json({ fecha, movimientos: movs, cierre_existente: existing });
}
async function handleCierreGuardar(req, res) {
  const b = req.body;
  const fecha = b.fecha || today();
  const movs = await query('SELECT * FROM movimientos WHERE fecha = $1', [fecha]);
  const datos = JSON.stringify({ movimientos: movs, timestamp: new Date().toISOString() });
  const existing = await queryOne('SELECT id FROM cierres WHERE fecha = $1', [fecha]);
  if (existing) {
    await run('UPDATE cierres SET datos=$1, notas=$2, saldo_inicial=$3, cerrado_por=$4 WHERE id=$5',
      [datos, b.notas||'', b.saldo_inicial||0, req.user.username, existing.id]);
  } else {
    await run('INSERT INTO cierres (fecha, datos, notas, saldo_inicial, cerrado_por) VALUES ($1,$2,$3,$4,$5)',
      [fecha, datos, b.notas||'', b.saldo_inicial||0, req.user.username]);
  }
  await log('cierre', `Cierre de caja: ${fecha}`, req.user.username);
  res.json({ ok: true });
}
async function handleCierresHistorial(req, res) {
  res.json(await query('SELECT id, fecha, notas, saldo_inicial, cerrado_por, created_at FROM cierres ORDER BY fecha DESC LIMIT 30'));
}

// ═══ STATS ═══
async function handleStatsGet(req, res) {
  const dias = req.body.dias || 7;
  const desde = new Date(Date.now() - dias * 86400000).toISOString().split('T')[0];

  const ingresos = await query(`SELECT fecha, SUM(monto) as total FROM movimientos
    WHERE fecha >= $1 AND tipo IN ('pedido','cobro') GROUP BY fecha ORDER BY fecha`, [desde]);
  const egresos = await query(`SELECT fecha, SUM(monto) as total FROM movimientos
    WHERE fecha >= $1 AND tipo IN ('gasto','pago') GROUP BY fecha ORDER BY fecha`, [desde]);
  const porTipo = await query(`SELECT tipo, SUM(monto) as total, COUNT(*) as cantidad FROM movimientos
    WHERE fecha >= $1 GROUP BY tipo`, [desde]);
  const porMetodo = await query(`SELECT metodo_pago, SUM(monto) as total FROM movimientos
    WHERE fecha >= $1 AND tipo IN ('pedido','cobro') AND metodo_pago IS NOT NULL GROUP BY metodo_pago`, [desde]);
  const topClientes = await query(`SELECT c.nombre, COUNT(o.id) as ops, SUM(o.precio) as total
    FROM ops o JOIN clientes c ON o.cliente_id = c.id
    WHERE o.created_at >= $1 GROUP BY c.nombre, o.cliente_id ORDER BY total DESC LIMIT 10`, [desde]);

  res.json({ ingresos, egresos, porTipo, porMetodo, topClientes });
}

// ═══ ACTIVIDAD ═══
async function handleActividadGet(req, res) {
  const { desde, hasta, usuario, tipo } = req.body;
  let q = 'SELECT * FROM actividad WHERE 1=1';
  const params = [];
  let i = 1;
  if (desde) { q += ` AND fecha >= $${i++}`; params.push(desde + ' 00:00:00'); }
  if (hasta) { q += ` AND fecha <= $${i++}`; params.push(hasta + ' 23:59:59'); }
  if (usuario) { q += ` AND usuario = $${i++}`; params.push(usuario); }
  if (tipo) { q += ` AND tipo = $${i++}`; params.push(tipo); }
  q += ' ORDER BY fecha DESC LIMIT 200';
  const rows = await query(q, params);
  
  // Normalización estricta de fechas para evitar "Invalid Date" en el frontend
  const formatted = rows.map(r => {
    let dt = r.fecha;
    if (typeof dt === 'string') dt = new Date(dt.replace(' ', 'T'));
    const iso = (dt && dt instanceof Date && !isNaN(dt)) ? dt.toISOString() : new Date().toISOString();
    
    return { 
      ...r, 
      created_at: iso, 
      fecha_hora: iso,
      fecha: iso 
    };
  });
  res.json(formatted);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MERCADO PAGO — Integración de pagos online
// ═══════════════════════════════════════════════════════════════════════════════

const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN || '';
const MP_PUBLIC_KEY   = process.env.MP_PUBLIC_KEY   || '';
const APP_BASE_URL    = process.env.APP_BASE_URL || 'https://ecografica.onrender.com';

// ── Configuración pública (datos bancarios) ──
app.get('/api/checkout/config', (req, res) => {
  res.json({
    bank: {
      name: process.env.BANK_NAME || 'BANCO GALICIA',
      holder: process.env.BANK_HOLDER || 'ECOGRAFICA S.H.',
      cbu: process.env.BANK_CBU || '0070000000000000000000',
      alias: process.env.BANK_ALIAS || 'ECO.GRAFICA.PAGO',
    }
  });
});

// ── Crear pedido por transferencia ──
app.post('/api/checkout/transfer', async (req, res) => {
  try {
    const { items, cliente, total } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'Sin ítems' });

    // 1. Guardar orden con estado 'transferencia'
    const ordenRes = await pool.query(
      `INSERT INTO ordenes_web (items, total_ars, cliente_nombre, cliente_email, cliente_telefono, mp_status, metodo_pago, estado)
       VALUES ($1, $2, $3, $4, $5, 'transfer_pending', 'transferencia', 'pendiente') RETURNING id`,
      [JSON.stringify(items), total || 0, cliente?.nombre || '', cliente?.email || '', cliente?.telefono || '']
    );
    const ordenId = ordenRes.rows[0].id;

    // 2. Crear OP automáticamente (igual que el webhook pero sin registrar pago)
    const descripcion = items.map(i => `${i.title} x${i.quantity}`).join(' | ');
    let clienteId = null;
    if (cliente?.nombre) {
      const existeCliente = await pool.query('SELECT id FROM clientes WHERE nombre ILIKE $1 LIMIT 1', [cliente.nombre]);
      if (existeCliente.rows.length > 0) {
        clienteId = existeCliente.rows[0].id;
      } else {
        const newCliente = await pool.query(
          'INSERT INTO clientes (nombre, tel, email, notas) VALUES ($1,$2,$3,$4) RETURNING id',
          [cliente.nombre, cliente.telefono || null, cliente.email || null, 'Creado desde e-commerce (Transferencia)']
        );
        clienteId = newCliente.rows[0].id;
      }
    }

    const numero = await nextOPNumero();
    const opRes = await pool.query(
      `INSERT INTO ops (numero, estado, descripcion, cliente_id, precio, sena, metodo_sena, cantidad, notas, creado_por, usuario)
       VALUES ($1,'Presupuestado',$2,$3,$4,0,'transferencia',$5,$6,'ecommerce-web','system') RETURNING id`,
      [numero, `[WEB-TR] ${descripcion}`, clienteId, total, items.reduce((s, i) => s + (i.quantity || 1), 0), `Pedido Web #${ordenId} (Esperando transferencia)`]
    );
    
    await pool.query('UPDATE ordenes_web SET op_id=$1 WHERE id=$2', [opRes.rows[0].id, ordenId]);
    await log('venta_web', `Pedido por transferencia #${ordenId} ($${total})`, 'ecommerce-web');

    res.json({ ok: true, orden_id: ordenId, numero_op: numero });
  } catch (e) {
    console.error('Transfer order error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Exponer public key al frontend ──
app.get('/api/mp/config', (req, res) => {
  res.json({ publicKey: MP_PUBLIC_KEY, enabled: !!MP_ACCESS_TOKEN });
});

// ── Crear preferencia de pago ──
app.post('/api/mp/create_preference', async (req, res) => {
  try {
    const { items, cliente, total } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'Sin ítems' });

    // 1. Guardar orden pendiente en la DB
    const ordenRes = await pool.query(
      `INSERT INTO ordenes_web (items, total_ars, cliente_nombre, cliente_email, cliente_telefono, mp_status, estado)
       VALUES ($1, $2, $3, $4, $5, 'pending', 'pendiente') RETURNING id`,
      [JSON.stringify(items), total || 0, cliente?.nombre || '', cliente?.email || '', cliente?.telefono || '']
    );
    const ordenId = ordenRes.rows[0].id;

    // Registrar en Actividad que alguien inició un checkout aunque no haya pagado aún
    await log('op_nueva', `Intento de compra web #${ordenId} (Pendiente de pago MP)`, 'ecommerce-web', `Cliente: ${cliente?.nombre || 'Anónimo'} | Total: $${total||0}`);

    // Disparar recuperación silenciosa de pedidos previos (siempre que se crea uno nuevo)
    runAutoRecovery().catch(err => console.error("AutoRecovery trigger error:", err));


    if (!MP_ACCESS_TOKEN) {
      // Sin token configurado: modo demo - pero ya registramos la orden arriba
      return res.json({
        demo: true,
        orden_id: ordenId,
        message: 'Mercado Pago no configurado. Configure MP_ACCESS_TOKEN en Render.',
        init_point: `https://wa.me/541121918502?text=${encodeURIComponent(`Pedido Web #${ordenId}:\n${items.map(i=>`- ${i.title} x${i.quantity} = $${(i.unit_price*i.quantity).toLocaleString('es-AR')}`).join('\n')}\nTotal: $${total?.toLocaleString('es-AR')||0} ARS\n\nHola, te escribo para coordinar el pago de este pedido.`)}`
      });
    }

    // 2. Crear preferencia en MP
    const prefBody = {
      items: items.map(i => ({
        id: i.id || String(Math.random()),
        title: i.title,
        quantity: i.quantity || 1,
        unit_price: Math.round(i.unit_price),
        currency_id: 'ARS',
      })),
      payer: cliente?.email ? { email: cliente.email } : undefined,
      back_urls: {
        success: `${APP_BASE_URL}/pago/success?orden=${ordenId}`,
        failure: `${APP_BASE_URL}/pago/failure?orden=${ordenId}`,
        pending: `${APP_BASE_URL}/pago/pending?orden=${ordenId}`,
      },
      auto_return: 'approved',
      notification_url: `${APP_BASE_URL}/api/mp/webhook`,
      external_reference: String(ordenId),
      statement_descriptor: 'ECOGRAFICA',
    };

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(prefBody),
    });
    const mpData = await mpRes.json();

    if (!mpRes.ok) {
      console.error('MP error:', mpData);
      return res.status(502).json({ error: 'Error al crear preferencia en Mercado Pago', detail: mpData });
    }

    // 3. Guardar preference_id en orden
    await pool.query('UPDATE ordenes_web SET mp_preference_id = $1 WHERE id = $2', [mpData.id, ordenId]);

    res.json({
      preference_id: mpData.id,
      init_point: mpData.init_point,
      sandbox_init_point: mpData.sandbox_init_point,
      orden_id: ordenId,
    });
  } catch (e) {
    console.error('MP create_preference error:', e);
    res.status(500).json({ error: e.message });
  }
});

// ── Webhook de Mercado Pago (notificaciones IPN) ──
app.post('/api/mp/webhook', async (req, res) => {
  try {
    // Mercado Pago puede enviar 'type' y 'data.id' o 'topic' e 'id' 
    // Y pueden venir en el body (JSON o Form-encoded) o en los query parameters de la URL.
    const type = req.body.type || req.body.topic || req.query.topic || req.query.type;
    const dataId = req.body.data?.id || req.body.id || req.query.id || req.query['data.id'];
    
    console.log(`[Webhook MP] Evento detectado - Tipo/Topic: ${type}, ID: ${dataId}`);
    
    // Loguear el evento en la DB para auditoría inmediata (siempre, para debug)
    const debugInfo = { body: req.body, query: req.query };
    await log('webhook_raw', `Evento MP: ${type || 'unknown'}`, 'system', JSON.stringify(debugInfo));
    
    // Responder rápido a MP para evitar reintentos innecesarios
    res.sendStatus(200);

    // Solo procesamos pagos
    if (type !== 'payment' || !dataId) return;

    // Obtener detalles del pago con retry simple
    let payment;
    try {
      const payRes = await fetch(`https://api.mercadopago.com/v1/payments/${dataId}`, {
        headers: { 'Authorization': `Bearer ${MP_ACCESS_TOKEN}` }
      });
      payment = await payRes.json();
    } catch (err) {
      console.error(`❌ Error consultando pago ${dataId} en MP:`, err.message);
      await log('webhook_error', `Error fetch pago ${dataId}: ${err.message}`, 'system');
      return;
    }

    if (!payment || !payment.external_reference) {
      console.warn(`⚠️ Webhook skip: El pago ${dataId} no tiene external_reference o falló el fetch.`);
      await log('webhook_warn', `Pago ${dataId} ignorado: falta external_reference`, 'system');
      return;
    }

    const ordenId = parseInt(payment.external_reference);
    const status = payment.status;
    console.log(`ℹ️ Orden #${ordenId}: Status ${status} (MP ID: ${dataId})`);
    
    await log('webhook_debug', `Procesando Orden #${ordenId}, Status: ${status}`, 'system');

    // Actualizar estado de la orden web
    await pool.query(
      `UPDATE ordenes_web SET mp_payment_id=$1, mp_status=$2, estado=$3, updated_at=NOW() WHERE id=$4`,
      [String(dataId), status, status === 'approved' ? 'pagado' : status, ordenId]
    );

    // Si el pago fue aprobado → crear OP en el ERP automáticamente
    if (status === 'approved') {
      const orden = await pool.query('SELECT * FROM ordenes_web WHERE id=$1', [ordenId]);
      const o = orden.rows[0];
      if (!o) return;

      const items = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
      const descripcion = items.map(i => `${i.title} x${i.quantity}`).join(' | ');

      // Buscar o crear cliente en el CRM
      let clienteId = null;
      if (o.cliente_nombre) {
        const existeCliente = await pool.query(
          'SELECT id FROM clientes WHERE nombre ILIKE $1 LIMIT 1', [o.cliente_nombre]
        );
        if (existeCliente.rows.length > 0) {
          clienteId = existeCliente.rows[0].id;
        } else {
          const newCliente = await pool.query(
            'INSERT INTO clientes (nombre, tel, email, notas) VALUES ($1,$2,$3,$4) RETURNING id',
            [o.cliente_nombre, o.cliente_telefono || null, o.cliente_email || null, 'Creado automáticamente desde e-commerce']
          );
          clienteId = newCliente.rows[0].id;
        }
      }

      // Calcular comisión (Mercado Pago)
      let comision = 0;
      if (payment.fee_details) {
        comision = payment.fee_details.reduce((sum, fee) => sum + (fee.amount || 0), 0);
      } else if (payment.transaction_details && payment.transaction_details.net_received_amount) {
        comision = o.total_ars - payment.transaction_details.net_received_amount;
      }

      // Crear OP
      const numero = await nextOPNumero();
      const opRes = await pool.query(
        `INSERT INTO ops (numero, estado, descripcion, cliente_id, precio, sena, metodo_sena, cantidad, notas, creado_por, usuario, comision_mp)
         VALUES ($1,'Recibido',$2,$3,$4,$5,'mp',$6,$7,'ecommerce-web','ecommerce-web',$8) RETURNING id`,
        [
          numero,
          `[WEB] ${descripcion}`,
          clienteId,
          o.total_ars,
          o.total_ars,
          items.reduce((s, i) => s + (i.quantity || 1), 0),
          `Pedido web #${ordenId} | Pago MP: ${dataId}`,
          comision
        ]
      );
      const opId = opRes.rows[0].id;

      // Registrar movimiento en caja
      await pool.query(
        `INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, cliente_id, op_id, metodo_pago, usuario, comision_mp)
         VALUES ($1,$2,'pedido',$3,$4,$5,$6,'mp','ecommerce-web',$7)`,
        [today(), nowTime(), `[MP] ${descripcion}`, o.total_ars, clienteId, opId, comision]
      );

      // Vincular op_id a la orden web
      await pool.query('UPDATE ordenes_web SET op_id=$1 WHERE id=$2', [opId, ordenId]);

      // Registrar en log de actividad
      await log('venta_web', `Venta web #${ordenId} → OP ${numero} ($${o.total_ars})`, 'ecommerce-web',
        `Cliente: ${o.cliente_nombre || 'sin nombre'} | Pago MP: ${dataId}`);

      console.log(`✅ Pago MP aprobado: OP ${numero} creada para orden web #${ordenId}`);
    }
  } catch (e) {
    console.error('MP webhook error:', e);
    // Intentamos registrar el error en la DB para que el usuario pueda verlo en el panel de Actividad
    try {
      await pool.query(
        'INSERT INTO actividad (tipo, descripcion, detalle, usuario) VALUES ($1,$2,$3,$4)',
        ['error_webhook', `Error procesando webhook MP: ${e.message}`, e.stack, 'system']
      );
    } catch (dbErr) {
      console.error('CRITICAL: Could not log webhook error to DB:', dbErr.message);
    }
  }
});

// ── Estado de una orden por ID ──
app.get('/api/mp/order/:id', async (req, res) => {
  try {
    const orden = await pool.query('SELECT * FROM ordenes_web WHERE id=$1', [req.params.id]);
    if (!orden.rows.length) return res.status(404).json({ error: 'Orden no encontrada' });
    res.json(orden.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Listar órdenes web (requiere auth) ──
app.get('/api/mp/orders', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'No autenticado' });
  const rows = await pool.query('SELECT * FROM ordenes_web ORDER BY created_at DESC LIMIT 100');
  res.json(rows.rows);
});

// ── FORZAR / SIMULAR WEBHOOK (DEBUG) ──
// Esta ruta permite "empujar" una orden que se haya cobrado en MP pero no se registró en el ERP.
app.get('/api/admin/simulate_webhook/:ordenId', async (req, res) => {
  // Nota: Deberíamos pedir auth, pero para debug rápido la dejamos con un secreto simple o solo logueamos
  try {
    const { ordenId } = req.params;
    console.log(`[Admin] Simulando aprobación para orden #${ordenId}...`);
    
    // Obtenemos la orden
    const oRes = await pool.query('SELECT * FROM ordenes_web WHERE id=$1', [ordenId]);
    const o = oRes.rows[0];
    if (!o) return res.status(404).send(`Orden #${ordenId} no encontrada`);
    
    // Ya tiene OP?
    if (o.op_id) return res.send(`La orden #${ordenId} ya tiene la OP #${o.op_id} asociada.`);

    // Ejecutamos la MISMA lógica del webhook para crear el cliente y la OP
    const items = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
    const descripcion = items.map(i => `${i.title} x${i.quantity}`).join(' | ');

    let clienteId = null;
    if (o.cliente_nombre) {
      const existeCliente = await pool.query('SELECT id FROM clientes WHERE nombre ILIKE $1 LIMIT 1', [o.cliente_nombre]);
      if (existeCliente.rows.length > 0) {
        clienteId = existeCliente.rows[0].id;
      } else {
        const newCliente = await pool.query(
          'INSERT INTO clientes (nombre, tel, email, notas) VALUES ($1,$2,$3,$4) RETURNING id',
          [o.cliente_nombre, o.cliente_telefono || null, o.cliente_email || null, 'Creado manualmente vía simulación']
        );
        clienteId = newCliente.rows[0].id;
      }
    }

    const numero = await nextOPNumero();
    const comisionSim = Math.round(o.total_ars * 0.055 * 100) / 100; // 5.5% default for simulation
    const opRes = await pool.query(
      `INSERT INTO ops (numero, estado, descripcion, cliente_id, precio, sena, metodo_sena, cantidad, notas, creado_por, usuario, comision_mp)
       VALUES ($1,'Recibido',$2,$3,$4,$5,'mp',$6,$7,'ecommerce-web','admin-debug',$8) RETURNING id`,
      [numero, `[SIM] ${descripcion}`, clienteId, o.total_ars, o.total_ars,
       items.reduce((s, i) => s + (i.quantity || 1), 0), `Forzado manual #${ordenId}`, comisionSim]
    );
    const opId = opRes.rows[0].id;

    await pool.query(
      `INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, cliente_id, op_id, metodo_pago, usuario, comision_mp)
       VALUES ($1,$2,'pedido',$3,$4,$5,$6,'mp','admin-debug',$7)`,
      [today(), nowTime(), `[MP_SIM] ${descripcion}`, o.total_ars, clienteId, opId, comisionSim]
    );

    await pool.query('UPDATE ordenes_web SET op_id=$1, estado=$2 WHERE id=$3', [opId, 'pagado', ordenId]);
    await log('debug', `Simulación exitosa: Orden web #${ordenId} → OP ${numero}`, 'admin-debug');

    res.send({ ok: true, message: `Orden web #${ordenId} registrada exitosamente como OP ${numero}`, opId });

  } catch (err) {
    console.error('Simulate webhook error:', err);
    res.status(500).send({ error: err.message });
  }
});

// ── Lógica Centralizada de Recuperación ──
async function runAutoRecovery() {
  if (!MP_ACCESS_TOKEN) return { procesadas: 0, recuperadas: 0, detalle: [] };
  
  try {
    const ordRes = await pool.query("SELECT * FROM ordenes_web WHERE estado IN ('pendiente', 'pending') ORDER BY created_at ASC");
    const ordenes = ordRes.rows;
    let report = [];
    
    for (const o of ordenes) {
      if (!o.id) continue;
      
      try {
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/search?external_reference=${o.id}`, {
          headers: { 'Authorization': `Bearer ${MP_ACCESS_TOKEN}` }
        });
        const mpData = await mpRes.json();
        
        if (mpData.results && mpData.results.length > 0) {
          const pagoAprobado = mpData.results.find(p => p.status === 'approved');
          
          if (pagoAprobado) {
            const ordenId = o.id;
            const items = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
            const descripcion = items.map(i => `${i.title} x${i.quantity}`).join(' | ');
            
            let clienteId = null;
            if (o.cliente_nombre) {
              const existeCliente = await pool.query('SELECT id FROM clientes WHERE nombre ILIKE $1 LIMIT 1', [o.cliente_nombre]);
              if (existeCliente.rows.length > 0) { clienteId = existeCliente.rows[0].id; } 
              else {
                const newCliente = await pool.query(
                  'INSERT INTO clientes (nombre, tel, email, notas) VALUES ($1,$2,$3,$4) RETURNING id',
                  [o.cliente_nombre, o.cliente_telefono || null, o.cliente_email || null, 'Recuperado auto']
                );
                clienteId = newCliente.rows[0].id;
              }
            }

            const numero = await nextOPNumero();
            let comision = 0;
            if (pagoAprobado.fee_details) comision = pagoAprobado.fee_details.reduce((sum, f) => sum + (f.amount || 0), 0);
            else if (pagoAprobado.transaction_details?.net_received_amount) comision = o.total_ars - pagoAprobado.transaction_details.net_received_amount;

            const opRes = await pool.query(
              `INSERT INTO ops (numero, estado, descripcion, cliente_id, precio, sena, metodo_sena, cantidad, notas, creado_por, usuario, comision_mp)
               VALUES ($1,'Recibido',$2,$3,$4,$5,'mp',$6,$7,'ecommerce-web','admin-recovery',$8) RETURNING id`,
              [numero, `[REC] ${descripcion}`, clienteId, o.total_ars, o.total_ars, items.reduce((s, i) => s + (i.quantity || 1), 0), `Recuperación MP Automática`, comision]
            );
            const opId = opRes.rows[0].id;

            await pool.query(
              `INSERT INTO movimientos (fecha, hora, tipo, descripcion, monto, cliente_id, op_id, metodo_pago, usuario, comision_mp)
               VALUES ($1,$2,'pedido',$3,$4,$5,$6,'mp','admin-recovery',$7)`,
              [today(), nowTime(), `[MP_REC] ${descripcion}`, o.total_ars, clienteId, opId, comision]
            );

            await pool.query("UPDATE ordenes_web SET op_id=$1, estado='pagado', mp_status='approved', mp_payment_id=$2, updated_at=NOW() WHERE id=$3", 
              [opId, String(pagoAprobado.id), ordenId]);

            await log('venta_web', `Venta web #${ordenId} (Recup. Auto) → OP ${numero}`, 'admin-recovery', 
              `Cliente: ${o.cliente_nombre||'N/A'} | Pago MP: ${pagoAprobado.id}`);
              
            report.push(`Orden #${ordenId}: Recuperada como OP ${numero}`);
          }
        }
      } catch (e) {
        console.error(`Error procesando orden ${o.id}:`, e);
      }
    }
    return { procesadas: ordenes.length, recuperadas: report.length, detalle: report };
  } catch (err) {
    console.error('Error en runAutoRecovery:', err);
    return { error: err.message };
  }
}

// ── RECUPERACIÓN MASIVA MANUAL DE WEBHOOKS PERDIDOS ──
app.get('/api/admin/recover_mp', async (req, res) => {
  try {
    const result = await runAutoRecovery();
    if (result.error) return res.status(500).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Arrancar el poller automático de Mercado Pago (cada 30 segundos)
setInterval(async () => {
  const result = await runAutoRecovery();
  if (result.recuperadas > 0) {
    console.log(`[AutoRecovery] SE RECUPERARON ${result.recuperadas} ÓRDENES ATASCADAS.`);
  }
}, 30 * 1000);

// ── Migración: asegurar tabla ordenes_web existe ──
app.get('/api/mp/migrate', async (req, res) => {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS ordenes_web (
      id SERIAL PRIMARY KEY,
      mp_preference_id TEXT,
      mp_payment_id TEXT,
      mp_status TEXT DEFAULT 'pending',
      metodo_pago TEXT DEFAULT 'mercadopago',
      items JSONB NOT NULL DEFAULT '[]',
      total_ars REAL DEFAULT 0,
      cliente_nombre TEXT,
      cliente_email TEXT,
      cliente_telefono TEXT,
      op_id INTEGER,
      estado TEXT DEFAULT 'pendiente',
      notas TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )`);
    // Asegurar columna metodo_pago por si la tabla ya existe
    try { await pool.query('ALTER TABLE ordenes_web ADD COLUMN metodo_pago TEXT DEFAULT \'mercadopago\''); } catch(e){}
    res.json({ ok: true, message: 'Tabla ordenes_web asegurada' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Catch-all: serve SPA index.html ──
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ── Start ──
async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`\n🖨️  Gráfica Pro corriendo en http://localhost:${PORT}\n`);
      console.log('   Usuario: admin');
      console.log('   Contraseña: admin123\n');
      console.log('   DB: PostgreSQL (' + (process.env.DATABASE_URL ? 'remota' : 'local') + ')\n');
    });
  } catch (e) {
    console.error('❌ Error conectando a PostgreSQL:', e.message);
    console.error('\n   Asegurate de tener PostgreSQL corriendo y la DB creada:');
    console.error('   CREATE DATABASE grafica_pro;\n');
    console.error('   O configurá DATABASE_URL en las variables de entorno.\n');
    process.exit(1);
  }
}
start();
