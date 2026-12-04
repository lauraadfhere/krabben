import {
  AppwriteException,
  Client,
  Databases,
  Permission,
  Role,
  Storage
} from 'node-appwrite';

const endpoint = process.env.APPWRITE_ENDPOINT;
const projectId = process.env.APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.APPWRITE_DATABASE_ID ?? 'krabben-store';
const booksId = process.env.APPWRITE_BOOKS_COLLECTION_ID ?? 'books';
const bookReviewsId = process.env.APPWRITE_BOOK_REVIEWS_COLLECTION_ID ?? 'book-reviews';
const bookGroupsId = process.env.APPWRITE_BOOK_GROUPS_COLLECTION_ID ?? 'book-groups';
const ordersId = process.env.APPWRITE_ORDERS_COLLECTION_ID ?? 'orders';
const orderItemsId = process.env.APPWRITE_ORDER_ITEMS_COLLECTION_ID ?? 'order-items';
const siteSettingsId = process.env.APPWRITE_SITE_SETTINGS_COLLECTION_ID ?? 'site-settings';

if (!endpoint || !projectId || !apiKey) {
  throw new Error('Set APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID and APPWRITE_API_KEY in .env.local first.');
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const databases = new Databases(client);
const storage = new Storage(client);

async function ensureResource(description, find, create) {
  try {
    return await find();
  } catch (error) {
    if (!(error instanceof AppwriteException && error.code === 404)) throw error;
    console.log(`Creating ${description}…`);
    return create();
  }
}

await ensureResource(
  `database "${databaseId}"`,
  () => databases.get(databaseId),
  () => databases.create(databaseId, 'Krabben Bookstore')
);

const collections = [
  {
    id: booksId,
    name: 'Books',
    attributes: [
      {type: 'string', key: 'slug', size: 160, required: true},
      {type: 'string', key: 'title', size: 256, required: true},
      {type: 'string', key: 'author', size: 160, required: true},
      {type: 'enum', key: 'format', elements: ['ebook', 'paperback'], required: true},
      {type: 'string', key: 'description', size: 4000, required: true},
      {type: 'string', key: 'coverFileId', size: 36, required: false},
      {type: 'string', key: 'coverUrl', size: 2048, required: false},
      {type: 'string', key: 'ebookFileId', size: 36, required: false},
      {type: 'integer', key: 'priceMinor', min: 0, required: true},
      {type: 'string', key: 'currency', size: 3, required: true},
      {type: 'string', key: 'isbn', size: 20, required: false},
      {type: 'integer', key: 'pageCount', min: 1, required: false},
      {type: 'string', key: 'videoUrl', size: 2048, required: false},
      {type: 'string', key: 'language', size: 16, required: true},
      {type: 'string', key: 'categories', size: 80, required: false, array: true},
      {type: 'string', key: 'retailerLinks', size: 2200, required: false, array: true},
      {type: 'string', key: 'galleryFileIds', size: 36, required: false, array: true},
      {type: 'integer', key: 'stockQuantity', min: 0, required: true},
      {type: 'enum', key: 'status', elements: ['draft', 'published'], required: true},
      {type: 'boolean', key: 'featured', required: true},
      {type: 'string', key: 'createdBy', size: 36, required: true}
    ],
    indexes: [
      {key: 'books_slug_unique', type: 'unique', attributes: ['slug']},
      {key: 'books_status', type: 'key', attributes: ['status']}
    ]
  },
  {
    id: bookReviewsId,
    name: 'Book reviews',
    attributes: [
      {type: 'string', key: 'bookId', size: 36, required: true},
      {type: 'string', key: 'customerId', size: 36, required: true},
      {type: 'string', key: 'customerName', size: 128, required: true},
      {type: 'integer', key: 'rating', min: 1, max: 5, required: true},
      {type: 'string', key: 'title', size: 120, required: false},
      {type: 'string', key: 'body', size: 3000, required: true},
      {type: 'enum', key: 'status', elements: ['pending', 'approved', 'rejected'], required: true}
    ],
    indexes: [
      {key: 'reviews_book_status', type: 'key', attributes: ['bookId', 'status']},
      {key: 'reviews_customer_book_unique', type: 'unique', attributes: ['customerId', 'bookId']}
    ]
  },
  {
    id: bookGroupsId,
    name: 'Book groups',
    attributes: [
      {type: 'string', key: 'name', size: 256, required: true},
      {type: 'enum', key: 'kind', elements: ['bundle', 'series'], required: true},
      {type: 'string', key: 'description', size: 2000, required: true},
      {type: 'string', key: 'bookIds', size: 36, required: true, array: true},
      {type: 'enum', key: 'status', elements: ['draft', 'published'], required: true},
      {type: 'string', key: 'createdBy', size: 36, required: true}
    ],
    indexes: [
      {key: 'book_groups_status', type: 'key', attributes: ['status']}
    ]
  },
  {
    id: ordersId,
    name: 'Orders',
    attributes: [
      {type: 'string', key: 'customerId', size: 36, required: true},
      {type: 'email', key: 'customerEmail', required: true},
      {type: 'string', key: 'orderNumber', size: 32, required: true},
      {type: 'enum', key: 'status', elements: ['pending', 'paid', 'processing', 'shipped', 'fulfilled', 'cancelled', 'refunded'], required: true},
      {type: 'integer', key: 'subtotalMinor', min: 0, required: true},
      {type: 'integer', key: 'shippingMinor', min: 0, required: true},
      {type: 'integer', key: 'totalMinor', min: 0, required: true},
      {type: 'string', key: 'currency', size: 3, required: true},
      {type: 'string', key: 'shippingName', size: 128, required: false},
      {type: 'string', key: 'shippingAddress', size: 512, required: false},
      {type: 'string', key: 'shippingCity', size: 128, required: false},
      {type: 'string', key: 'shippingPostalCode', size: 24, required: false},
      {type: 'string', key: 'shippingCountry', size: 2, required: false},
      {type: 'string', key: 'paymentReference', size: 128, required: false}
    ],
    indexes: [
      {key: 'orders_customer', type: 'key', attributes: ['customerId']},
      {key: 'orders_number_unique', type: 'unique', attributes: ['orderNumber']}
    ]
  },
  {
    id: orderItemsId,
    name: 'Order items',
    attributes: [
      {type: 'string', key: 'orderId', size: 36, required: true},
      {type: 'string', key: 'bookId', size: 36, required: true},
      {type: 'string', key: 'title', size: 256, required: true},
      {type: 'enum', key: 'format', elements: ['ebook', 'paperback'], required: true},
      {type: 'integer', key: 'unitPriceMinor', min: 0, required: true},
      {type: 'integer', key: 'quantity', min: 1, required: true},
      {type: 'integer', key: 'lineTotalMinor', min: 0, required: true}
    ],
    indexes: [
      {key: 'items_order', type: 'key', attributes: ['orderId']},
      {key: 'items_book', type: 'key', attributes: ['bookId']}
    ]
  },
  {
    id: siteSettingsId,
    name: 'Site settings',
    attributes: [
      {type: 'string', key: 'youtubeUrl', size: 2048, required: true},
      {type: 'string', key: 'linkedinUrl', size: 2048, required: true},
      {type: 'string', key: 'faviconUrl', size: 2048, required: false}
    ],
    indexes: []
  }
];

async function createAttribute(collectionId, attribute) {
  switch (attribute.type) {
    case 'string':
      return databases.createStringAttribute(
        databaseId, collectionId, attribute.key, attribute.size, attribute.required,
        attribute.default ?? null, attribute.array ?? false
      );
    case 'enum':
      return databases.createEnumAttribute(
        databaseId, collectionId, attribute.key, attribute.elements, attribute.required,
        attribute.default ?? null
      );
    case 'integer':
      return databases.createIntegerAttribute(
        databaseId, collectionId, attribute.key, attribute.required,
        attribute.min ?? null, attribute.max ?? null, attribute.default ?? null
      );
    case 'boolean':
      return databases.createBooleanAttribute(
        databaseId, collectionId, attribute.key, attribute.required, attribute.default ?? null
      );
    case 'email':
      return databases.createEmailAttribute(databaseId, collectionId, attribute.key, attribute.required);
  }
}

for (const collection of collections) {
  await ensureResource(
    `collection "${collection.id}"`,
    () => databases.getCollection(databaseId, collection.id),
    () => databases.createCollection(databaseId, collection.id, collection.name, [], false)
  );

  const existing = new Set(
    (await databases.listAttributes(databaseId, collection.id)).attributes.map(({key}) => key)
  );
  for (const attribute of collection.attributes) {
    if (!existing.has(attribute.key)) {
      await createAttribute(collection.id, attribute);
      console.log(`Added ${collection.id}.${attribute.key}`);
    }
  }

  let available = false;
  for (let attempt = 0; attempt < 30; attempt++) {
    const currentAttributes = await databases.listAttributes(databaseId, collection.id);
    if (collection.attributes.every(({key}) =>
      currentAttributes.attributes.some((attribute) => attribute.key === key && attribute.status === 'available')
    )) {
      available = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  if (!available) {
    throw new Error(`Appwrite did not finish creating the attributes for "${collection.id}". Run the setup command again.`);
  }

  const existingIndexes = new Set(
    (await databases.listIndexes(databaseId, collection.id)).indexes.map(({key}) => key)
  );
  for (const index of collection.indexes) {
    if (!existingIndexes.has(index.key)) {
      await databases.createIndex(
        databaseId,
        collection.id,
        index.key,
        index.type,
        index.attributes
      );
      console.log(`Added ${collection.id} index "${index.key}"`);
    }
  }
}

await ensureResource(
  'public book-cover bucket',
  () => storage.getBucket(process.env.APPWRITE_BOOK_COVERS_BUCKET_ID ?? 'book-covers'),
  () => storage.createBucket(
    process.env.APPWRITE_BOOK_COVERS_BUCKET_ID ?? 'book-covers',
    'Book covers',
    [Permission.read(Role.any())],
    false,
    true,
    10 * 1024 * 1024,
    ['jpg', 'jpeg', 'png', 'webp']
  )
);
await ensureResource(
  'private ebook-files bucket',
  () => storage.getBucket(process.env.APPWRITE_EBOOK_FILES_BUCKET_ID ?? 'ebook-files'),
  () => storage.createBucket(
    process.env.APPWRITE_EBOOK_FILES_BUCKET_ID ?? 'ebook-files',
    'Private ebook files',
    [],
    true,
    true,
    50 * 1024 * 1024,
    ['pdf', 'epub']
  )
);

console.log('Appwrite bookstore database schema is ready.');
