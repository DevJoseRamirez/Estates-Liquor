# Shipping policy update

Paste these into Shopify admin by hand. Only the packing and delivery time wording changes. Everything else on the page stays as it is.

To paste the HTML blocks, click the `<>` (Show HTML) button in the Shopify editor first.

---

## 1. Shipping Policy page

**Where:** Online Store > Pages > Shipping Policy

**What changes:** the first paragraph under "Order Processing and Delivery Time".

**Old**

> Orders are processed within 1 to 5 business days. Once your order has been processed and packaged, standard ground shipping typically takes 3 to 5 business days, and nearby states may arrive sooner. Orders placed on weekends or holidays begin processing the next business day. Processing and delivery may take longer during peak periods such as Black Friday and December, and delivery dates are estimates, not guarantees.

**New**

> Orders take 1 to 3 business days to pack, then usually 3 to 6 business days to arrive with UPS Ground. We ship Monday to Thursday, so orders placed Friday to Sunday ship Monday at the earliest. Packing and delivery may take longer around holidays and during peak periods such as Black Friday and December, and delivery dates are estimates, not guarantees.

### Full page, ready to paste (HTML)

```html
<h3>Age Requirement</h3>
<p>You must be 21 years or older to purchase from Estates Liquor. A valid government-issued ID is required upon delivery. UPS will not leave packages unattended, so an adult must be present to sign.</p>
<h3>Order Processing and Delivery Time</h3>
<p>Orders take 1 to 3 business days to pack, then usually 3 to 6 business days to arrive with UPS Ground. We ship Monday to Thursday, so orders placed Friday to Sunday ship Monday at the earliest. Packing and delivery may take longer around holidays and during peak periods such as Black Friday and December, and delivery dates are estimates, not guarantees.</p>
<p>We ship from Coronado, CA via UPS. Tracking information is emailed when your order ships.</p>
<h3>States We Ship To</h3>
<p>We ship to most US states. We currently do not ship to: Tennessee, American Samoa, Micronesia, Guam, Marshall Islands, Northern Mariana Islands, Palau, Puerto Rico, US Virgin Islands, or APO/FPO addresses. Not sure if we ship to you? Email us at support@estatesliquor.com before ordering.</p>
<h3>Delivery Attempts</h3>
<p>UPS will attempt delivery up to 3 times. If a package comes back to us because of failed attempts, refused delivery, an unclaimed package or an incorrect or incomplete address, we refund the order minus a 10% restocking fee, minus the original shipping charge, and minus any return shipping the carrier bills us. Packages returned opened or damaged are not refunded.</p>
<h3>Damaged or Lost Packages</h3>
<p>Shipping protection is optional and is added at checkout. If your order has shipping protection and it arrives damaged or is lost or stolen in transit, we will replace or refund the bottle. Contact us within 48 hours of delivery at support@estatesliquor.com with your order number and photos. Orders without shipping protection are not covered for loss, theft or damage in transit. If we ship the wrong item, we will replace or refund it whether or not shipping protection was added.</p>
```

### Optional: add the shipping prices

The page doesn't list prices today. To add them, paste this right above `<h3>States We Ship To</h3>`. It matches the new FAQ answer.

```html
<h3>Shipping Cost</h3>
<p>Shipping is priced by the number of bottles in your order, and it is the same in every state we ship to:</p>
<p>1 bottle: <strong>$26.99</strong><br>2 bottles: <strong>$29.99</strong><br>3 to 5 bottles: <strong>$32.99</strong><br>6 to 9 bottles: <strong>$44.99</strong><br>10 to 12 bottles: <strong>$64.99</strong></p>
<p>These are standard shipping prices. Any faster options and their prices are shown at checkout.</p>
```

---

## 2. Shipping policy in Settings

**Where:** Settings > Policies > Shipping policy

This is a separate copy with its own wording. Replace the "Processing Time" and "Delivery Time" sections with this:

```html
<h3>Processing Time</h3>
<p>Orders take 1 to 3 business days to pack. We ship Monday to Thursday, so orders placed Friday to Sunday ship Monday at the earliest. Packing may take longer around holidays and during peak periods such as Black Friday and December.</p>
<h3>Delivery Time</h3>
<p>Once packed, orders usually take 3 to 6 business days to arrive with UPS Ground. Delivery dates are estimates, not guarantees.</p>
```

---

## 3. Refund policy in Settings

**Where:** Settings > Policies > Refund policy

Replace the paragraph under "Processing and Shipping Time" with this:

```html
<p>Orders take 1 to 3 business days to pack, then usually 3 to 6 business days to arrive with UPS Ground. We ship Monday to Thursday, so orders placed Friday to Sunday ship Monday at the earliest. Packing and delivery may take longer around holidays and during peak periods such as Black Friday and December, and delivery dates are estimates, not guarantees.</p>
```
