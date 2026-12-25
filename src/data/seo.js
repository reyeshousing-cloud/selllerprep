export const SITE_URL_PLACEHOLDER = 'https://yourdomain.site';

export const HOME_SEO = {
  title: 'SellerPrep — 9 Free Browser Tools for Online & WhatsApp Sellers',
  description:
    'Free, no-login browser tools for e-commerce and WhatsApp sellers. Create catalog cards, clean Shopify & WooCommerce CSVs, compress WebP photos, and print 4x6 labels locally.',
  h1: '9 Free, Private Browser Tools for E-Commerce & WhatsApp Sellers',
};

export const TOOL_SEO = {
  'whatsapp-card': {
    slug: 'whatsapp-product-catalog-card-generator',
    title: 'Free WhatsApp Product Catalog Card Generator (No Login)',
    description:
      'Use our whatsapp product catalog card generator free in your browser. Design 1:1 posts and WhatsApp status product flyers with price, currency, and contact handle.',
    h1: 'WhatsApp Product Catalog Card Generator',
    intro:
      'Create clean, shareable product cards right inside your browser with this whatsapp product catalog card generator free for everyday sellers. Whether you need a WhatsApp status product flyer maker for daily drops or a crisp product price card generator for WhatsApp Business chats, simply upload a photo and export a ready-to-post PNG in seconds.',
    applicationCategory: 'DesignApplication',
    steps: [
      {
        title: 'Upload your product photo',
        body: 'Drag and drop any JPG, PNG, or WebP photo—or click Use Sample Photo to test the layout immediately.',
      },
      {
        title: 'Add price, currency, and handle',
        body: 'Enter your product title, select ₦, $, £, €, or ₹, pick a Square 1:1 or Vertical 9:16 Status layout, and add your WhatsApp number.',
      },
      {
        title: 'Download your high-res PNG',
        body: 'Click Download PNG to save a 1080px flyer ready for WhatsApp Business catalogs, status updates, and Instagram stories.',
      },
    ],
    faqs: [
      {
        q: 'Is this WhatsApp product catalog card generator free with no watermark?',
        a: 'Yes. Every card exports at full 1080×1080 or 1080×1920 resolution with zero watermarks, no signup, and no daily export limits.',
      },
      {
        q: 'Are my product photos uploaded to a server?',
        a: 'No. Your images are drawn locally on an HTML5 canvas inside your browser, so unreleased inventory and store pricing stay completely private.',
      },
      {
        q: 'Can I make vertical flyers for WhatsApp Status?',
        a: 'Yes. Switch the card template from Square 1:1 Post to Vertical 9:16 Status to use it as a crisp WhatsApp status product flyer maker.',
      },
    ],
    related: ['badge-stamper', 'square-padder', 'invoice-receipt'],
  },

  'csv-cleaner': {
    slug: 'woocommerce-shopify-csv-cleaner',
    title: 'Free WooCommerce & Shopify CSV Product Feed Cleaner',
    description:
      'Clean messy spreadsheets with this woocommerce csv product feed cleaner online. Remove duplicate SKUs, strip currency symbols, trim spaces, and map Shopify import headers.',
    h1: 'WooCommerce & Shopify CSV Product Feed Cleaner',
    intro:
      'Stop fighting broken product imports with this woocommerce csv product feed cleaner online. You can quickly fix supplier CSV files for Shopify import, remove duplicate SKU rows from a product CSV free of charge, trim hidden spaces, and strip currency symbols before uploading to your store.',
    applicationCategory: 'BusinessApplication',
    steps: [
      {
        title: 'Upload your messy CSV file',
        body: 'Drop any exported supplier sheet or click Try with a Sample Messy CSV to preview how the cleaner handles real errors.',
      },
      {
        title: 'Toggle your cleanup rules',
        body: 'Turn on duplicate row removal, whitespace trimming, currency stripping on your price column, and WooCommerce or Shopify header mapping.',
      },
      {
        title: 'Review counts and export',
        body: 'Compare the before-and-after row summary, inspect the cleaned preview table, and download your import-ready CSV file.',
      },
    ],
    faqs: [
      {
        q: 'How do I remove duplicate SKUs from a product CSV free?',
        a: 'Upload your file and keep "Remove duplicate rows" enabled. SellerPrep deduplicates identical rows in browser memory and displays exactly how many duplicates were removed.',
      },
      {
        q: 'Can this tool fix supplier CSV headers for Shopify import?',
        a: 'Yes. Select Shopify or WooCommerce under "Standardize Headers For" to automatically map common columns like Name, Price, SKU, Stock, Category, and Image.',
      },
      {
        q: 'Does it keep my supplier pricing private?',
        a: 'Yes. Parsing and cleaning run entirely in your browser via PapaParse—no spreadsheets or vendor lists are ever transmitted online.',
      },
    ],
    related: ['price-updater', 'barcode-sheet', 'shipping-label'],
  },

  'price-updater': {
    slug: 'bulk-price-markup-csv-updater',
    title: 'Bulk Store Price-Markup CSV Updater — Add % or Flat Fee',
    description:
      'Adjust entire catalogs with this bulk price markup csv calculator online. Increase product prices in CSV by percentage, apply discounts, or add flat fees with .99 rounding.',
    h1: 'Bulk Store Price-Markup CSV Updater',
    intro:
      'Recalculate hundreds or thousands of store prices in seconds using this bulk price markup csv calculator online. Whether you need to increase product prices in a CSV by percentage, run a storewide sale, or use a supplier price list markup tool free with automatic .99 rounding, every change is previewed side by side before export.',
    applicationCategory: 'BusinessApplication',
    steps: [
      {
        title: 'Load your product price CSV',
        body: 'Drop your store export or supplier sheet into the uploader. SellerPrep detects your price column automatically.',
      },
      {
        title: 'Choose markup, discount, or flat fee',
        body: 'Pick +% Markup, -% Off, or Flat +/- adjustment, enter your amount, and select Exact, Whole #, or .99 rounding.',
      },
      {
        title: 'Check diffs and download',
        body: 'Verify old vs. new prices in the live table, then download your updated CSV ready to re-import into Shopify or WooCommerce.',
      },
    ],
    faqs: [
      {
        q: 'Can I increase product prices in a CSV by percentage and round to .99?',
        a: 'Yes. Select "+% Markup", enter your target percentage (for example 15%), and choose ".99" rounding to produce clean retail pricing across every row.',
      },
      {
        q: 'What if my price column has currency symbols like $ or ₦?',
        a: 'The calculator parses numbers even when prices contain currency signs or commas, and writes back clean numeric values for hassle-free store imports.',
      },
      {
        q: 'Will any negative prices happen during flat discounts?',
        a: 'Not if you keep "Clamp prices so none go below 0" checked—any discounted item that drops below zero automatically stays at 0.',
      },
    ],
    related: ['csv-cleaner', 'invoice-receipt', 'whatsapp-card'],
  },

  'badge-stamper': {
    slug: 'batch-sold-out-badge-stamper',
    title: 'Free Batch "Sold Out" & Discount Badge Stamper for Product Photos',
    description:
      'Add sold out badge to multiple photos online in seconds. Stamp NEW, 50% OFF, or custom ribbons onto bulk product images and download a single ZIP file.',
    h1: 'Batch "Sold Out" & Discount Badge Stamper',
    intro:
      'Skip repetitive manual edits when you need to add a sold out badge to multiple photos online. This bulk discount sticker stamper for product photos lets you apply crisp SOLD OUT, NEW, 50% OFF, BEST SELLER, or custom overlays to dozens of images at once—ideal when you want to batch watermark product images free inside your browser.',
    applicationCategory: 'DesignApplication',
    steps: [
      {
        title: 'Drop your product photos',
        body: 'Upload one or multiple JPG, PNG, or WebP images at the same time to stamp them as a single batch.',
      },
      {
        title: 'Pick your badge text and placement',
        body: 'Choose a preset sticker or type custom text, set your brand color, and place it Top-Left, Top-Right, or as a diagonal Center Ribbon.',
      },
      {
        title: 'Export PNGs or a ZIP archive',
        body: 'Download individual updated photos or grab the entire batch in one click using Download All as ZIP.',
      },
    ],
    faqs: [
      {
        q: 'How can I add a sold out badge to multiple photos online at once?',
        a: 'Drop all affected product images into the upload zone, select the "SOLD OUT" preset, pick your corner or ribbon style, and click "Download All as ZIP".',
      },
      {
        q: 'Can I use custom promo text like "FLASH SALE" or my store handle?',
        a: 'Yes. The Custom Badge Text field accepts up to 24 characters so it doubles as a bulk discount sticker stamper or simple batch watermark tool.',
      },
      {
        q: 'Does stamping reduce the resolution of my product images?',
        a: 'No. Every badge is rendered directly onto the image at its original pixel dimensions and exported as a lossless PNG.',
      },
    ],
    related: ['square-padder', 'webp-compressor', 'whatsapp-card'],
  },

  'square-padder': {
    slug: 'batch-product-photo-square-padder',
    title: 'Batch Product Photo Resizer & White-Background Square Padder',
    description:
      'Batch resize product photos to square white background (1080×1080) with zero cropping. Free bulk ecommerce image padder that keeps full product framing.',
    h1: 'Batch Product Photo Resizer & Square Padder',
    intro:
      'Give your storefront a uniform grid when you batch resize product photos to square white background dimensions. Designed to make phone photos 1:1 square without cropping or stretching, this bulk ecommerce image padder free tool centers every shot inside a crisp 1080×1080 frame with white or custom hex padding.',
    applicationCategory: 'DesignApplication',
    steps: [
      {
        title: 'Add uneven phone photos',
        body: 'Drag portrait, landscape, or mixed-ratio product images into the queue all at once.',
      },
      {
        title: 'Select background color and margin',
        body: 'Choose pure white, soft gray, cream, matte slate, or any custom hex code and adjust the inner breathing margin slider.',
      },
      {
        title: 'Download 1080×1080 images',
        body: 'Choose PNG or JPG output, download single files, or save your entire uniform catalog in one ZIP archive.',
      },
    ],
    faqs: [
      {
        q: 'How do I make phone photos 1:1 square without cropping my product?',
        a: 'Drop your tall or wide photos into the padder—each photo scales proportionally to fit inside 1080×1080 with clean solid padding instead of cutting off edges.',
      },
      {
        q: 'Can I match my store theme instead of using pure white?',
        a: 'Yes. Pick from preset neutral swatches or enter any custom brand hex color using the color picker.',
      },
      {
        q: 'Is 1080×1080 good for Shopify, WooCommerce, and Instagram?',
        a: 'Yes. 1080×1080 is the standard high-clarity square size recommended for product grids, carousels, and WhatsApp catalogs.',
      },
    ],
    related: ['webp-compressor', 'badge-stamper', 'whatsapp-card'],
  },

  'webp-compressor': {
    slug: 'bulk-product-image-webp-compressor',
    title: 'Free Bulk Product Image to WebP Compressor (100% Private)',
    description:
      'Bulk convert product photos to webp offline browser tool. Compress ecommerce images to WebP with no upload, live size savings, and ZIP download.',
    h1: 'Image-to-WebP Bulk Compressor',
    intro:
      'Speed up slow product pages when you bulk convert product photos to WebP in an offline browser workspace. Because it is a client-side JPG to WebP batch converter, you can compress ecommerce images to WebP with no upload, preview exact byte savings per file, and download everything zipped in seconds.',
    applicationCategory: 'UtilitiesApplication',
    steps: [
      {
        title: 'Drop JPG or PNG product images',
        body: 'Add as many photos as you need—each file converts locally using your browser canvas engine.',
      },
      {
        title: 'Tune WebP quality and max width',
        body: 'Slide quality between 10% and 95% and optionally cap width at 1200px or 800px for fast mobile storefronts.',
      },
      {
        title: 'Compare savings and download',
        body: 'Check exact original vs. new WebP file sizes and percentage saved, then export individual files or a ZIP bundle.',
      },
    ],
    faqs: [
      {
        q: 'How do I compress ecommerce images to WebP with no upload?',
        a: 'This converter encodes WebP images using your browser canvas API. Nothing leaves your computer or phone, making it safe for private product shoots.',
      },
      {
        q: 'What quality setting works best for online stores?',
        a: 'Around 75% to 82% typically shrinks JPG and PNG files by 60%–85% while keeping sharp product texture and color accuracy.',
      },
      {
        q: 'Can I resize oversized camera images at the same time?',
        a: 'Yes. Select a max width cap like 1200px (ideal for Shopify) or 800px (fast mobile) to shrink both pixel dimensions and file size in one pass.',
      },
    ],
    related: ['square-padder', 'badge-stamper', 'csv-cleaner'],
  },

  'shipping-label': {
    slug: 'a4-to-4x6-shipping-label-formatter',
    title: 'Free 4x6 Thermal Shipping Label & Waybill PDF Formatter',
    description:
      'Use our printable 4x6 shipping label pdf generator free with no signup. Convert order info or CSV rows into crisp thermal waybill labels with barcodes.',
    h1: 'Printable 4×6 Shipping Label & Waybill Formatter',
    intro:
      'Turn messy order messages into clean parcels with this printable 4x6 shipping label PDF generator free for independent shops. Whether you convert order info to a thermal waybill label one by one or batch-import an orders CSV, this small business shipping label maker needs no signup and adds a scannable CODE128 barcode automatically.',
    applicationCategory: 'BusinessApplication',
    steps: [
      {
        title: 'Enter details or upload an order CSV',
        body: 'Type sender, receiver, order ID, weight, and delivery note—or drop a CSV file to autofill orders and print them in bulk.',
      },
      {
        title: 'Verify the live 4×6 label preview',
        body: 'Check that recipient address, phone number, carrier header, package note, and barcode read clearly on the thermal layout.',
      },
      {
        title: 'Download your print-ready PDF',
        body: 'Export a single 4×6 inch PDF waybill or a multi-page batch PDF ready for thermal label printers.',
      },
    ],
    faqs: [
      {
        q: 'Are exported PDFs sized correctly for 4×6 thermal printers?',
        a: 'Yes. Every PDF page is generated at exact 4 × 6 inches (101.6 × 152.4 mm), compatible with standard thermal printers like Zebra, Munbyn, and Rollo.',
      },
      {
        q: 'Can I batch print multiple orders from a CSV file?',
        a: 'Yes. Drop an orders CSV with columns like Order ID, Name, Address, and Phone, then click "All Labels" to download one multi-page PDF.',
      },
      {
        q: 'Are customer addresses saved anywhere?',
        a: 'Never. Addresses and phone numbers stay only in your open browser tab while generating the PDF.',
      },
    ],
    related: ['barcode-sheet', 'invoice-receipt', 'csv-cleaner'],
  },

  'barcode-sheet': {
    slug: 'sku-barcode-label-sheet-pdf-generator',
    title: 'Free Barcode & SKU Label Sheet PDF Generator (A4 Print-Ready)',
    description:
      'Create sheets with our bulk sku barcode label sheet generator pdf a4 tool. Print product barcode stickers from any list with no login or signup.',
    h1: 'Barcode & SKU Label Sheet PDF Generator',
    intro:
      'Organize shelves and inventory bags quickly using this bulk SKU barcode label sheet generator PDF A4 tool. Built as a no-login SKU label maker for small sellers, it lets you paste a list of SKUs and product names to print product barcode stickers from a list free on standard A4 sticker paper.',
    applicationCategory: 'BusinessApplication',
    steps: [
      {
        title: 'Paste your SKUs and product names',
        body: 'Enter one SKU per line (using SKU | Product Name) or paste a comma-separated list of inventory codes.',
      },
      {
        title: 'Choose quantity, format, and A4 grid',
        body: 'Set how many labels you want per SKU, pick CODE128, CODE39, or EAN-13, and select 14, 24, or 40 labels per A4 sheet.',
      },
      {
        title: 'Download and print your A4 PDF',
        body: 'Preview Page 1 with crisp cut guides, then export a multi-page A4 PDF ready for laser or inkjet sticker sheets.',
      },
    ],
    faqs: [
      {
        q: 'Which barcode format should I choose for custom store SKUs?',
        a: 'Use CODE128 for mixed letters, numbers, and dashes like BAG-001. Choose EAN-13 only when you have 12- or 13-digit numeric retail codes.',
      },
      {
        q: 'Does it automatically create multiple pages for large lists?',
        a: 'Yes. If your total label count exceeds one A4 grid (for example 24 labels), SellerPrep automatically spills remaining stickers onto Page 2+.',
      },
      {
        q: 'Can I turn off product names above the barcode?',
        a: 'Yes. Uncheck "Print product name above each barcode" to print pure minimal SKU barcode labels.',
      },
    ],
    related: ['shipping-label', 'csv-cleaner', 'invoice-receipt'],
  },

  'invoice-receipt': {
    slug: 'free-whatsapp-seller-invoice-receipt-generator',
    title: 'Free Invoice & Sales Receipt PDF Generator for Small Sellers',
    description:
      'Use our free receipt pdf generator for small sellers no login required. Create instant sales invoices with logo, tax, discount, and clean A4 PDF download.',
    h1: 'Invoice & Sales Receipt PDF Generator',
    intro:
      'Send professional order confirmations with this free receipt PDF generator for small sellers with no login required. Designed as an instant sales invoice maker with logo download, this offline browser receipt generator for online stores automatically calculates subtotals, discounts, tax, and totals in ₦, $, £, €, or ₹.',
    applicationCategory: 'BusinessApplication',
    steps: [
      {
        title: 'Add store info and optional logo',
        body: 'Enter your business name, contact details, customer info, invoice number, date, and optional PNG/JPG/WebP logo.',
      },
      {
        title: 'Fill line items, tax, and discounts',
        body: 'Add as many products or delivery fees as you need. Subtotal, tax percentage, and grand total calculate instantly.',
      },
      {
        title: 'Download your A4 PDF receipt',
        body: 'Review the live invoice layout on the right and click Download PDF Receipt to share immediately over WhatsApp or email.',
      },
    ],
    faqs: [
      {
        q: 'Can I generate receipts without creating an account?',
        a: 'Yes. SellerPrep is a free receipt PDF generator for small sellers with no login, no email wall, and no watermark on downloaded PDFs.',
      },
      {
        q: 'Does my store logo keep its original shape on the PDF?',
        a: 'Yes. Uploaded PNG, JPG, and WebP logos are normalized in-browser and scaled proportionally so wide or tall marks never look stretched.',
      },
      {
        q: 'Why do Naira (₦) and Rupee (₹) PDFs show NGN and INR?',
        a: 'Standard built-in PDF fonts do not safely encode ₦ or ₹ on every reader. Using NGN and INR guarantees crisp, readable amounts everywhere.',
      },
    ],
    related: ['whatsapp-card', 'shipping-label', 'price-updater'],
  },
};
