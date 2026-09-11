// Client-side fallback architecture generator engine

export const NODE_TYPE_CONFIG = {
  service: { color: '#6366f1', bgColor: 'rgba(99,102,241,0.08)', icon: '⚙️' },
  gateway: { color: '#f59e0b', bgColor: 'rgba(245,158,11,0.08)', icon: '🔀' },
  client: { color: '#10b981', bgColor: 'rgba(16,185,129,0.08)', icon: '💻' },
  external: { color: '#6b7280', bgColor: 'rgba(107,114,128,0.08)', icon: '🌐' },
  database: { color: '#3b82f6', bgColor: 'rgba(59,130,246,0.08)', icon: '🗄️' },
  cache: { color: '#ef4444', bgColor: 'rgba(239,68,68,0.08)', icon: '⚡' },
  queue: { color: '#8b5cf6', bgColor: 'rgba(139,92,246,0.08)', icon: '📨' },
  search: { color: '#f97316', bgColor: 'rgba(249,115,22,0.08)', icon: '🔍' },
  loadbalancer: { color: '#14b8a6', bgColor: 'rgba(20,184,166,0.08)', icon: '⚖️' },
  cdn: { color: '#ec4899', bgColor: 'rgba(236,72,153,0.08)', icon: '🌍' },
  monitoring: { color: '#78716c', bgColor: 'rgba(120,113,108,0.08)', icon: '📊' },
  default: { color: '#64748b', bgColor: 'rgba(100,116,139,0.08)', icon: '🔧' },
};

export const LAYOUT_COLUMNS = {
  client: 0,
  cdn: 0,
  loadbalancer: 1,
  gateway: 2,
  service: 3,
  database: 4,
  cache: 4,
  queue: 4,
  search: 4,
  monitoring: 5,
  external: 5,
};

export const buildDiagramFromArchitecture = (architecture) => {
  const nodes = [];
  const edges = [];
  const idToIndex = {};

  const allEntities = [
    ...(architecture.services || []).map(s => ({ ...s, nodeCategory: s.type || 'service' })),
    ...(architecture.databases || []).map(d => ({ ...d, nodeCategory: d.type || 'database' })),
    ...(architecture.infrastructure || []).map(i => ({ ...i, nodeCategory: i.type || 'loadbalancer' })),
  ];

  const columnGroups = {};
  allEntities.forEach(entity => {
    const col = LAYOUT_COLUMNS[entity.nodeCategory] ?? 3;
    if (!columnGroups[col]) columnGroups[col] = [];
    columnGroups[col].push(entity);
  });

  const COL_WIDTH = 220;
  const ROW_HEIGHT = 130;
  const START_X = 50;
  const START_Y = 60;

  const sortedCols = Object.keys(columnGroups).sort((a, b) => a - b);
  sortedCols.forEach(col => {
    const entities = columnGroups[col];
    entities.forEach((entity, rowIdx) => {
      const config = NODE_TYPE_CONFIG[entity.nodeCategory] || NODE_TYPE_CONFIG.default;
      const node = {
        id: entity.id,
        type: 'architectureNode',
        position: {
          x: START_X + parseInt(col) * COL_WIDTH,
          y: START_Y + rowIdx * ROW_HEIGHT,
        },
        data: {
          label: entity.name,
          nodeType: entity.nodeCategory,
          technology: entity.technology || '',
          description: entity.description || '',
          color: config.color,
          bgColor: config.bgColor,
          icon: config.icon,
          port: entity.port,
          responsibilities: entity.responsibilities || [],
          collections: entity.collections || [],
        },
      };
      nodes.push(node);
      idToIndex[entity.id] = node;
    });
  });

  const validIds = new Set(nodes.map(n => n.id));
  const edgeIds = new Set();

  (architecture.connections || []).forEach((conn) => {
    if (!validIds.has(conn.from) || !validIds.has(conn.to)) return;
    const edgeId = `edge-${conn.from}-${conn.to}`;
    if (edgeIds.has(edgeId)) return;
    edgeIds.add(edgeId);

    const isAsync = conn.async || false;
    const edge = {
      id: edgeId,
      source: conn.from,
      target: conn.to,
      type: 'smoothstep',
      animated: isAsync,
      label: conn.protocol || '',
      data: {
        protocol: conn.protocol,
        description: conn.description,
        async: isAsync,
      },
      style: {
        stroke: isAsync ? '#8b5cf6' : '#94a3b8',
        strokeWidth: 2,
        strokeDasharray: isAsync ? '5,5' : 'none',
      },
      markerEnd: {
        type: 'arrowclosed',
        color: isAsync ? '#8b5cf6' : '#94a3b8',
      },
      labelStyle: { fontSize: 10, fill: '#64748b' },
      labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
    };
    edges.push(edge);
  });

  return { nodes, edges };
};

export const generateLocalArchitecture = (requirement, customTitle) => {
  const reqTitle = customTitle || requirement.split(' ').slice(0, 4).join(' ');
  const title = reqTitle.charAt(0).toUpperCase() + reqTitle.slice(1);

  const architecture = {
    title: `${title} Architecture`,
    overview: `A production-grade, highly scalable microservices system architecture for ${requirement}. Engineered for fault tolerance, high throughput, and seamless observability.`,
    hld: `High Level Design (HLD): The platform employs an Event-Driven Microservices Architecture. Incoming HTTPS traffic hits CloudFront CDN and AWS Application Load Balancer before entering through a unified API Gateway (Kong/Nginx). Requests are authenticated via JWT tokens in the Auth Service. Microservices communicate synchronously via REST/gRPC for user operations and asynchronously via Apache Kafka for background workflow processing.`,
    lld: `Low Level Design (LLD): The core services follow domain-driven design principles. The API Gateway routes requests based on URL path prefixes and enforces global rate limiting (Redis token bucket). Each service manages its own dedicated storage layer following the Database-per-Service pattern. Redis provides sub-millisecond caching for session data and hot data reads. ElasticSearch indexer syncs with database change feeds for full-text search capability.`,
    databaseSchema: `Users: {_id, name, email, passwordHash, role, createdAt}\nSessions: {_id, userId, token, expiresAt}\nAuditLogs: {_id, userId, action, IP, timestamp}\nEntities: {_id, serviceId, status, payload, updatedAt}`,
    techStack: {
      frontend: ['React 18', 'Vite', 'Tailwind CSS', 'React Flow'],
      backend: ['Node.js', 'Express.js', 'Python FastAPI', 'gRPC'],
      database: ['MongoDB', 'PostgreSQL', 'Redis', 'Apache Kafka'],
      infrastructure: ['Docker', 'Kubernetes', 'AWS ALB', 'CloudFront'],
      monitoring: ['Prometheus', 'Grafana', 'Datadog', 'ELK Stack'],
    },
    services: [
      { id: 'client-app', name: 'Web / Mobile Client', type: 'client', technology: 'React / Next.js', description: 'Single Page App frontend interface', responsibilities: ['UI Rendering', 'State Management'], port: 3000 },
      { id: 'api-gateway', name: 'API Gateway', type: 'gateway', technology: 'Kong / Nginx', description: 'Central ingress router', responsibilities: ['Authentication Routing', 'Rate Limiting', 'CORS Management'], port: 8080 },
      { id: 'auth-service', name: 'Auth & Identity Service', type: 'service', technology: 'Node.js', description: 'Handles authentication and identity', responsibilities: ['JWT Issuance', 'Bcrypt Hashing', 'Role Permissions'], port: 3001 },
      { id: 'user-service', name: 'User Management Service', type: 'service', technology: 'Node.js', description: 'User account profiles & preferences', responsibilities: ['User CRUD', 'Profile Management'], port: 3002 },
      { id: 'core-service', name: 'Core Engine Service', type: 'service', technology: 'Node.js / Python', description: 'Main business logic processor', responsibilities: ['Business Rules', 'Transaction Handling'], port: 3003 },
      { id: 'notification-service', name: 'Notification Service', type: 'service', technology: 'Node.js', description: 'Email, SMS, & Push alerts', responsibilities: ['Email Dispatch', 'Push Notifications'], port: 3004 },
    ],
    databases: [
      { id: 'user-db', name: 'User Document DB', type: 'database', technology: 'MongoDB', description: 'Stores user accounts and profiles', collections: ['users', 'sessions', 'auth_logs'] },
      { id: 'core-db', name: 'Core Relational DB', type: 'database', technology: 'PostgreSQL', description: 'ACID-compliant transactional store', collections: ['transactions', 'orders', 'metadata'] },
      { id: 'redis-cache', name: 'Redis Cache & Session', type: 'cache', technology: 'Redis', description: 'In-memory cache & pub/sub', collections: ['user_sessions', 'rate_limits', 'hot_cache'] },
      { id: 'message-queue', name: 'Event Streaming Queue', type: 'queue', technology: 'Apache Kafka', description: 'Decoupled event queue', collections: ['user_events', 'notifications'] },
    ],
    infrastructure: [
      { id: 'load-balancer', name: 'AWS Application Load Balancer', type: 'loadbalancer', technology: 'AWS ALB', description: 'Traffic distribution with SSL termination' },
      { id: 'cdn', name: 'CloudFront CDN', type: 'cdn', technology: 'AWS CloudFront', description: 'Global static asset delivery' },
      { id: 'monitoring', name: 'Prometheus & Grafana', type: 'monitoring', technology: 'Prometheus', description: 'Metrics & health monitoring' },
    ],
    apis: [
      { service: 'auth-service', endpoint: '/api/auth/register', method: 'POST', description: 'Register new user account', auth: false },
      { service: 'auth-service', endpoint: '/api/auth/login', method: 'POST', description: 'Authenticate user & issue JWT', auth: false },
      { service: 'user-service', endpoint: '/api/users/profile', method: 'GET', description: 'Fetch current user profile', auth: true },
      { service: 'core-service', endpoint: '/api/core/execute', method: 'POST', description: 'Execute business operation', auth: true },
      { service: 'core-service', endpoint: '/api/core/status', method: 'GET', description: 'Check process status', auth: true },
    ],
    connections: [
      { from: 'client-app', to: 'cdn', protocol: 'HTTPS', description: 'Static asset requests', async: false },
      { from: 'client-app', to: 'load-balancer', protocol: 'HTTPS', description: 'REST / GraphQL API calls', async: false },
      { from: 'load-balancer', to: 'api-gateway', protocol: 'HTTP', description: 'Routed ingress traffic', async: false },
      { from: 'api-gateway', to: 'auth-service', protocol: 'HTTP', description: 'Token validation requests', async: false },
      { from: 'api-gateway', to: 'user-service', protocol: 'HTTP', description: 'Profile management requests', async: false },
      { from: 'api-gateway', to: 'core-service', protocol: 'HTTP', description: 'Business logic execution', async: false },
      { from: 'auth-service', to: 'user-db', protocol: 'MongoDB Wire', description: 'User data persistence', async: false },
      { from: 'auth-service', to: 'redis-cache', protocol: 'RESP', description: 'Session caching & token revocation', async: false },
      { from: 'user-service', to: 'user-db', protocol: 'MongoDB Wire', description: 'Profile updates', async: false },
      { from: 'core-service', to: 'core-db', protocol: 'PostgreSQL Protocol', description: 'Transactional persistence', async: false },
      { from: 'core-service', to: 'redis-cache', protocol: 'RESP', description: 'Hot data caching', async: false },
      { from: 'core-service', to: 'message-queue', protocol: 'Kafka Protocol', description: 'Asynchronous event streaming', async: true },
      { from: 'message-queue', to: 'notification-service', protocol: 'Kafka Protocol', description: 'Event consumption', async: true },
      { from: 'api-gateway', to: 'monitoring', protocol: 'Metrics', description: 'Prometheus metrics scraping', async: true },
    ],
    scaling: {
      strategies: [
        'Horizontal Pod Autoscaling (HPA) based on CPU/Memory usage',
        'Database Read Replicas for PostgreSQL query offloading',
        'Redis Cluster with multi-AZ replication',
        'Multi-region CDN caching for static assets',
      ],
      loadBalancing: 'Weighted Round-Robin with health check probing on AWS ALB',
      caching: 'Multi-layer caching: In-memory LRU at gateway + distributed Redis cluster',
      database: 'MongoDB auto-sharding by tenantId + PostgreSQL connection pooling via PgBouncer',
      monitoring: ['Prometheus scraping', 'Grafana dashboards', 'OpenTelemetry trace propagation'],
    },
    security: [
      'JWT Authentication with RSA256 signature verification',
      'End-to-End TLS 1.3 encryption in transit',
      'Rate Limiting & DDoS mitigation via Cloudflare / API Gateway',
      'Bcrypt password hashing (Cost factor 12)',
      'Strict CORS policy & Security Headers (Helmet.js)',
      'Input validation using Zod / Joi schemas',
    ],
    estimatedComplexity: 'high',
  };

  return architecture;
};
