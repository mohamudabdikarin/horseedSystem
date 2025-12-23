import mongoose from 'mongoose';

// Audit Log Schema
const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: [
      'LOGIN', 'LOGOUT', 'LOGIN_FAILED',
      'CREATE_STUDENT', 'UPDATE_STUDENT', 'DELETE_STUDENT',
      'CREATE_DEPARTMENT', 'UPDATE_DEPARTMENT', 'DELETE_DEPARTMENT',
      'CREATE_COURSE', 'UPDATE_COURSE', 'DELETE_COURSE',
      'CREATE_GRADE', 'UPDATE_GRADE', 'DELETE_GRADE', 'BULK_IMPORT_GRADES',
      'CREATE_ADMIN', 'UPDATE_ADMIN', 'DELETE_ADMIN',
      'GENERATE_CERTIFICATE', 'DOWNLOAD_TRANSCRIPT',
      'MARK_ATTENDANCE', 'UPDATE_ATTENDANCE', 'DELETE_ATTENDANCE',
      'CHANGE_PASSWORD', 'RESET_PASSWORD',
      'EXPORT_DATA', 'IMPORT_DATA'
    ]
  },
  resource: {
    type: String, // e.g., 'Student', 'Department', 'Course'
  },
  resourceId: {
    type: String, // ID of the affected resource
  },
  details: {
    type: mongoose.Schema.Types.Mixed, // Additional details about the action
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  success: {
    type: Boolean,
    default: true,
  },
  errorMessage: {
    type: String,
  }
});

// Index for efficient querying
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ timestamp: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

// Audit logging middleware
const auditLogger = (action, resource = null) => {
  return async (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log the action after the response is sent
      setImmediate(async () => {
        try {
          const user = req.user;
          if (user) {
            const logEntry = {
              userId: user._id,
              userEmail: user.email,
              action: action,
              resource: resource,
              resourceId: req.params.id || req.body.id || null,
              details: {
                method: req.method,
                path: req.path,
                body: sanitizeLogData(req.body),
                params: req.params,
                query: req.query,
              },
              ipAddress: req.ip || req.connection.remoteAddress,
              userAgent: req.get('User-Agent'),
              success: res.statusCode < 400,
              errorMessage: res.statusCode >= 400 ? data : null,
            };
            
            await AuditLog.create(logEntry);
          }
        } catch (error) {
          console.error('Audit logging error:', error);
        }
      });
      
      originalSend.call(this, data);
    };
    
    next();
  };
};

// Function to sanitize sensitive data from logs
const sanitizeLogData = (data) => {
  if (!data || typeof data !== 'object') return data;
  
  const sanitized = { ...data };
  const sensitiveFields = ['password', 'token', 'secret', 'key'];
  
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  
  return sanitized;
};

// Function to log authentication events
const logAuthEvent = async (action, email, success = true, errorMessage = null, ipAddress = null, userAgent = null) => {
  try {
    await AuditLog.create({
      userId: null, // No user ID for failed logins
      userEmail: email,
      action: action,
      resource: 'Authentication',
      details: {
        loginAttempt: true,
      },
      ipAddress: ipAddress,
      userAgent: userAgent,
      success: success,
      errorMessage: errorMessage,
    });
  } catch (error) {
    console.error('Auth audit logging error:', error);
  }
};

// Function to get audit logs (for admin viewing)
const getAuditLogs = async (filters = {}, limit = 100, skip = 0) => {
  try {
    const query = {};
    
    if (filters.userId) query.userId = filters.userId;
    if (filters.action) query.action = filters.action;
    if (filters.resource) query.resource = filters.resource;
    if (filters.startDate && filters.endDate) {
      query.timestamp = {
        $gte: new Date(filters.startDate),
        $lte: new Date(filters.endDate)
      };
    }
    
    const logs = await AuditLog.find(query)
      .populate('userId', 'email role')
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip);
    
    const total = await AuditLog.countDocuments(query);
    
    return { logs, total };
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    throw error;
  }
};

export { auditLogger, logAuthEvent, getAuditLogs, AuditLog };
export default auditLogger;