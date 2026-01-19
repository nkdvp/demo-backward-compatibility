import express, { json } from 'express';
import cors from 'cors';
import { createHash } from 'crypto';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(json());

// In-memory feature flags storage
let featureFlags = {
  newDashboard: { 
    enabled: false, 
    rollout: 0, 
    description: "New Dashboard UI with enhanced widgets" 
  },
  darkMode: { 
    enabled: true, 
    rollout: 100, 
    description: "Dark Mode Theme" 
  },
  betaAPI: { 
    enabled: false, 
    rollout: 50, 
    description: "Beta API v2 with improved performance" 
  },
  advancedAnalytics: { 
    enabled: false, 
    rollout: 25, 
    description: "Advanced Analytics Dashboard" 
  }
};

// Hash function for consistent user-based rollout
function getUserHash(userId) {
  const hash = createHash('md5').update(userId.toString()).digest('hex');
  return parseInt(hash.substring(0, 8), 16) % 100;
}

// Check if feature is enabled for a specific user
function isFeatureEnabledForUser(featureName, userId) {
  const feature = featureFlags[featureName];
  if (!feature) return false;
  
  // If feature is fully disabled, return false
  if (!feature.enabled && feature.rollout === 0) return false;
  
  // If feature is fully enabled, return true
  if (feature.enabled && feature.rollout === 100) return true;
  
  // Gradual rollout based on user hash
  const userHash = getUserHash(userId);
  return userHash < feature.rollout;
}

// GET /api/flags - Get all feature flags
app.get('/api/flags', (req, res) => {
  res.json({
    success: true,
    flags: featureFlags
  });
});

// POST /api/flags/:name/toggle - Toggle a specific flag
app.post('/api/flags/:name/toggle', (req, res) => {
  const { name } = req.params;
  
  if (!(name in featureFlags)) {
    return res.status(404).json({ 
      success: false, 
      error: 'Feature flag not found' 
    });
  }
  
  featureFlags[name].enabled = !featureFlags[name].enabled;
  
  res.json({
    success: true,
    flag: name,
    enabled: featureFlags[name].enabled
  });
});

// POST /api/flags/:name/rollout - Set percentage rollout
app.post('/api/flags/:name/rollout', (req, res) => {
  const { name } = req.params;
  const { percentage } = req.body;
  
  if (!(name in featureFlags)) {
    return res.status(404).json({ 
      success: false, 
      error: 'Feature flag not found' 
    });
  }
  
  if (percentage < 0 || percentage > 100) {
    return res.status(400).json({ 
      success: false, 
      error: 'Percentage must be between 0 and 100' 
    });
  }
  
  featureFlags[name].rollout = percentage;
  
  res.json({
    success: true,
    flag: name,
    rollout: featureFlags[name].rollout
  });
});

// GET /api/user-features/:userId - Get features enabled for specific user
app.get('/api/user-features/:userId', (req, res) => {
  const { userId } = req.params;
  
  const enabledFeatures = {};
  
  Object.keys(featureFlags).forEach(featureName => {
    enabledFeatures[featureName] = isFeatureEnabledForUser(featureName, userId);
  });
  
  res.json({
    success: true,
    userId,
    features: enabledFeatures,
    userHash: getUserHash(userId)
  });
});

// GET /api/dashboard - Example protected endpoint
app.get('/api/dashboard', (req, res) => {
  const userId = req.query.userId || 'default-user';
  
  const dashboardData = {
    version: isFeatureEnabledForUser('newDashboard', userId) ? 'v2' : 'v1',
    theme: isFeatureEnabledForUser('darkMode', userId) ? 'dark' : 'light',
    apiVersion: isFeatureEnabledForUser('betaAPI', userId) ? 'v2-beta' : 'v1',
    analytics: isFeatureEnabledForUser('advancedAnalytics', userId) ? 'advanced' : 'basic'
  };
  
  res.json({
    success: true,
    userId,
    data: dashboardData
  });
});

// POST /api/flags/reset - Reset all flags to default
app.post('/api/flags/reset', (req, res) => {
  featureFlags = {
    newDashboard: { enabled: false, rollout: 0, description: "New Dashboard UI with enhanced widgets" },
    darkMode: { enabled: true, rollout: 100, description: "Dark Mode Theme" },
    betaAPI: { enabled: false, rollout: 50, description: "Beta API v2 with improved performance" },
    advancedAnalytics: { enabled: false, rollout: 25, description: "Advanced Analytics Dashboard" }
  };
  
  res.json({
    success: true,
    message: 'All flags reset to default'
  });
});

app.listen(PORT, () => {
  console.log(`Feature Flag Server running on http://localhost:${PORT}`);
  console.log('\nAvailable endpoints:');
  console.log('  GET  /api/flags');
  console.log('  POST /api/flags/:name/toggle');
  console.log('  POST /api/flags/:name/rollout');
  console.log('  GET  /api/user-features/:userId');
  console.log('  GET  /api/dashboard?userId=xxx');
  console.log('  POST /api/flags/reset');
});