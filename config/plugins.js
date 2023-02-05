module.exports = ({ env }) => ({
  "import-export-entries": {
    enabled: true,
  },
  'invite-button': {
    enabled: true,
    resolve: './src/plugins/invite-button'
  },
  'google-classroom': {
    enabled: true,
    resolve: './src/plugins/google-classroom'
  },
  'import-export-entries': {
    enabled: true,
  },
  'users-permissions': {
    enabled: true,
    config: {
      jwtSecret: env('JWT_SECRET') || crypto.randomBytes(16).toString('base64'),
    },
  },
  upload: {
    config: {
      provider: "aws-s3",
      providerOptions: {
        accessKeyId: env("AWS_ACCESS_KEY_ID"),
        secretAccessKey: env("AWS_ACCESS_SECRET"),
        region: env("AWS_REGION"),
        params: {
          Bucket: env("AWS_BUCKET_NAME"),
        },
      },
      // These parameters could solve issues with ACL public-read access — see [this issue](https://github.com/strapi/strapi/issues/5868) for details
      actionOptions: {
        upload: {
          ACL: null,
        },
        uploadStream: {
          ACL: null,
        },
      },
    },
  },
  email: {
    config: {
      provider: 'sendgrid', // For community providers pass the full package name (e.g. provider: 'strapi-provider-email-mandrill')
      providerOptions: {
        apiKey: env('SENDGRID_API_KEY'),
      },
      settings: {
        defaultFrom: 'tech@sefactory.io',
        defaultReplyTo: 'tech@sefactory.io',
        testAddress: 'tech@sefactory.io',
      },
    },
  },
});

