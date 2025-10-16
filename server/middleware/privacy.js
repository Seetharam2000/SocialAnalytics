const logger = require('../utils/logger');

class PrivacyMiddleware {
  constructor() {
    this.gdprCompliant = true;
    this.ccpaCompliant = true;
    this.dataRetentionDays = 90;
    this.anonymizationEnabled = true;
  }

  // GDPR Compliance Middleware
  gdprCompliance(req, res, next) {
    try {
      // Check if user has consented to data processing
      const consent = req.headers['x-gdpr-consent'];
      if (!consent && req.method !== 'GET') {
        return res.status(403).json({
          error: 'GDPR consent required',
          message: 'You must provide consent for data processing',
          consentRequired: true
        });
      }

      // Add GDPR headers
      res.setHeader('X-GDPR-Compliant', 'true');
      res.setHeader('X-Data-Retention', `${this.dataRetentionDays} days`);
      res.setHeader('X-Anonymization', this.anonymizationEnabled ? 'enabled' : 'disabled');

      // Log GDPR compliance
      logger.info('GDPR compliance check passed', {
        userId: req.user?.userId,
        endpoint: req.path,
        method: req.method,
        timestamp: new Date()
      });

      next();
    } catch (error) {
      logger.error('GDPR compliance error:', error);
      res.status(500).json({ error: 'Privacy compliance error' });
    }
  }

  // CCPA Compliance Middleware
  ccpaCompliance(req, res, next) {
    try {
      // Check if user is from California
      const userLocation = req.headers['x-user-location'];
      const isCalifornia = userLocation === 'CA' || userLocation === 'California';

      if (isCalifornia) {
        // Add CCPA headers
        res.setHeader('X-CCPA-Compliant', 'true');
        res.setHeader('X-Do-Not-Sell', 'true');
        res.setHeader('X-Privacy-Rights', 'https://example.com/privacy-rights');

        // Log CCPA compliance
        logger.info('CCPA compliance check passed', {
          userId: req.user?.userId,
          location: userLocation,
          endpoint: req.path,
          timestamp: new Date()
        });
      }

      next();
    } catch (error) {
      logger.error('CCPA compliance error:', error);
      res.status(500).json({ error: 'Privacy compliance error' });
    }
  }

  // Data Anonymization Middleware
  anonymizeData(req, res, next) {
    try {
      if (this.anonymizationEnabled) {
        // Store original response data
        const originalSend = res.send;
        
        res.send = function(data) {
          // Anonymize sensitive data before sending
          if (typeof data === 'string') {
            try {
              const parsedData = JSON.parse(data);
              const anonymizedData = this.anonymizeResponseData(parsedData);
              return originalSend.call(this, JSON.stringify(anonymizedData));
            } catch (e) {
              return originalSend.call(this, data);
            }
          }
          return originalSend.call(this, data);
        }.bind(this);
      }

      next();
    } catch (error) {
      logger.error('Data anonymization error:', error);
      next();
    }
  }

  // Anonymize response data
  anonymizeResponseData(data) {
    if (!data || typeof data !== 'object') {
      return data;
    }

    const anonymized = { ...data };

    // Anonymize user data
    if (anonymized.user) {
      anonymized.user = {
        ...anonymized.user,
        email: this.anonymizeEmail(anonymized.user.email),
        firstName: this.anonymizeName(anonymized.user.firstName),
        lastName: this.anonymizeName(anonymized.user.lastName)
      };
    }

    // Anonymize post data
    if (anonymized.posts && Array.isArray(anonymized.posts)) {
      anonymized.posts = anonymized.posts.map(post => ({
        ...post,
        author: {
          ...post.author,
          username: this.anonymizeUsername(post.author.username),
          displayName: this.anonymizeName(post.author.displayName)
        }
      }));
    }

    // Anonymize campaign data
    if (anonymized.campaigns && Array.isArray(anonymized.campaigns)) {
      anonymized.campaigns = anonymized.campaigns.map(campaign => ({
        ...campaign,
        name: this.anonymizeCampaignName(campaign.name)
      }));
    }

    return anonymized;
  }

  // Anonymize email
  anonymizeEmail(email) {
    if (!email) return email;
    const [localPart, domain] = email.split('@');
    const anonymizedLocal = localPart.charAt(0) + '*'.repeat(localPart.length - 2) + localPart.charAt(localPart.length - 1);
    return `${anonymizedLocal}@${domain}`;
  }

  // Anonymize name
  anonymizeName(name) {
    if (!name) return name;
    if (name.length <= 2) return '*'.repeat(name.length);
    return name.charAt(0) + '*'.repeat(name.length - 2) + name.charAt(name.length - 1);
  }

  // Anonymize username
  anonymizeUsername(username) {
    if (!username) return username;
    if (username.length <= 3) return '*'.repeat(username.length);
    return username.charAt(0) + '*'.repeat(username.length - 2) + username.charAt(username.length - 1);
  }

  // Anonymize campaign name
  anonymizeCampaignName(name) {
    if (!name) return name;
    const words = name.split(' ');
    return words.map(word => {
      if (word.length <= 2) return '*'.repeat(word.length);
      return word.charAt(0) + '*'.repeat(word.length - 2) + word.charAt(word.length - 1);
    }).join(' ');
  }

  // Data Retention Middleware
  dataRetention(req, res, next) {
    try {
      // Add data retention headers
      res.setHeader('X-Data-Retention-Policy', `${this.dataRetentionDays} days`);
      res.setHeader('X-Data-Deletion', 'automatic');

      // Log data retention
      logger.info('Data retention policy applied', {
        userId: req.user?.userId,
        endpoint: req.path,
        retentionDays: this.dataRetentionDays,
        timestamp: new Date()
      });

      next();
    } catch (error) {
      logger.error('Data retention error:', error);
      next();
    }
  }

  // Privacy Rights Middleware
  privacyRights(req, res, next) {
    try {
      // Add privacy rights headers
      res.setHeader('X-Privacy-Rights', 'https://example.com/privacy-rights');
      res.setHeader('X-Data-Portability', 'https://example.com/data-portability');
      res.setHeader('X-Right-to-Deletion', 'https://example.com/right-to-deletion');

      next();
    } catch (error) {
      logger.error('Privacy rights error:', error);
      next();
    }
  }

  // Consent Management Middleware
  consentManagement(req, res, next) {
    try {
      const consent = req.headers['x-gdpr-consent'];
      const consentType = req.headers['x-consent-type'];

      if (consent) {
        // Log consent
        logger.info('User consent received', {
          userId: req.user?.userId,
          consentType,
          endpoint: req.path,
          timestamp: new Date()
        });

        // Add consent headers
        res.setHeader('X-Consent-Received', 'true');
        res.setHeader('X-Consent-Type', consentType || 'general');
      }

      next();
    } catch (error) {
      logger.error('Consent management error:', error);
      next();
    }
  }

  // Audit Logging Middleware
  auditLogging(req, res, next) {
    try {
      const originalSend = res.send;
      
      res.send = function(data) {
        // Log privacy-related actions
        logger.info('Privacy audit log', {
          userId: req.user?.userId,
          action: req.method,
          endpoint: req.path,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          timestamp: new Date(),
          statusCode: res.statusCode
        });

        return originalSend.call(this, data);
      };

      next();
    } catch (error) {
      logger.error('Audit logging error:', error);
      next();
    }
  }

  // Get privacy settings
  getPrivacySettings() {
    return {
      gdprCompliant: this.gdprCompliant,
      ccpaCompliant: this.ccpaCompliant,
      dataRetentionDays: this.dataRetentionDays,
      anonymizationEnabled: this.anonymizationEnabled,
      privacyPolicyUrl: 'https://example.com/privacy-policy',
      termsOfServiceUrl: 'https://example.com/terms-of-service',
      cookiePolicyUrl: 'https://example.com/cookie-policy'
    };
  }

  // Update privacy settings
  updatePrivacySettings(settings) {
    if (settings.gdprCompliant !== undefined) {
      this.gdprCompliant = settings.gdprCompliant;
    }
    if (settings.ccpaCompliant !== undefined) {
      this.ccpaCompliant = settings.ccpaCompliant;
    }
    if (settings.dataRetentionDays !== undefined) {
      this.dataRetentionDays = settings.dataRetentionDays;
    }
    if (settings.anonymizationEnabled !== undefined) {
      this.anonymizationEnabled = settings.anonymizationEnabled;
    }

    logger.info('Privacy settings updated', {
      settings: this.getPrivacySettings(),
      timestamp: new Date()
    });
  }
}

// Initialize singleton instance
let privacyMiddlewareInstance = null;

function getPrivacyMiddleware() {
  if (!privacyMiddlewareInstance) {
    privacyMiddlewareInstance = new PrivacyMiddleware();
  }
  return privacyMiddlewareInstance;
}

module.exports = {
  PrivacyMiddleware,
  getPrivacyMiddleware
};
