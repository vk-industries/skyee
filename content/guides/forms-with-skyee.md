title: Build a login and contact form with Skyee (labels, validation, layout)
description: Create clean, accessible forms using Skyee's field, input and check classes, add native HTML validation, and show valid and invalid states.

Forms are where many sites feel unfinished: inputs of different heights, labels that float away from their fields, error messages that appear in odd places. Skyee's form classes give every control the same height, border, focus ring and spacing, so a form looks consistent without custom CSS.

## The basic building block

Each control sits in a `sky-field` with a `sky-label` above it:

```html
<div class="sky-field">
  <label class="sky-label" for="email">Email</label>
  <input class="sky-input" id="email" type="email" autocomplete="email" required>
</div>
```

Two small habits make a large difference. The `for` attribute on the label matches the input's `id`, so clicking the label focuses the field and screen readers read the label with it. And the right `type` and `autocomplete` values let phones show the correct keyboard and let browsers fill the field for the user.

## A complete login form

```html
<form class="sky-card sky-card-body sky-stack" style="max-width: 380px; margin-inline: auto">
  <h3 class="sky-mb-0">Welcome back</h3>
  <p class="sky-text-muted sky-mb-0">Sign in to continue</p>

  <div class="sky-field">
    <label class="sky-label" for="login-email">Email</label>
    <input class="sky-input" id="login-email" type="email" autocomplete="email" required>
  </div>

  <div class="sky-field">
    <label class="sky-label" for="login-pass">Password</label>
    <input class="sky-input" id="login-pass" type="password" autocomplete="current-password" required minlength="8">
  </div>

  <div class="sky-row sky-between">
    <label class="sky-check"><input type="checkbox"> Remember me</label>
    <a href="/forgot">Forgot password?</a>
  </div>

  <button class="sky-btn sky-block" type="submit">Sign in</button>
</form>
```

`sky-stack` spaces the children evenly, `sky-block` makes the button fill the width of the card, and the card limits itself to 380 pixels and centres. Nothing here needs a stylesheet of your own.

## Validation with plain HTML

Browsers can already check many things for you. Attributes such as `required`, `type="email"`, `minlength`, `pattern` and `min`/`max` make the browser block submission and show a message. That is often enough for a small site, and it works even if JavaScript fails.

To style the result, Skyee offers the classes `sky-valid` and `sky-invalid`, and a message class that goes below the field:

```html
<div class="sky-field">
  <label class="sky-label" for="age">Age</label>
  <input class="sky-input sky-invalid" id="age" type="number" aria-invalid="true" aria-describedby="age-msg">
  <div class="sky-hint" id="age-msg">Enter a number between 18 and 99.</div>
</div>
```

Two things deserve attention here. `aria-invalid="true"` tells assistive technology the field has a problem, and `aria-describedby` connects the message to the field so it is read aloud together. The Validation page in the documentation shows the exact message class names to use.

## Add the classes with a little script

If you want the colours to appear as the person types, add the classes in an event handler:

```html
<script>
  var input = document.getElementById('age');
  input.addEventListener('blur', function () {
    var ok = input.checkValidity();
    input.classList.toggle('sky-invalid', !ok);
    input.classList.toggle('sky-valid', ok);
    input.setAttribute('aria-invalid', String(!ok));
  });
</script>
```

Using `blur` waits until the person leaves the field. Showing an error while they are still typing the first character is annoying.

## Other controls

Skyee styles selects, text areas, checkboxes, radio buttons and switches the same way:

```html
<div class="sky-field">
  <label class="sky-label" for="topic">Topic</label>
  <select class="sky-select" id="topic"><option>Support</option><option>Sales</option></select>
</div>
<div class="sky-field">
  <label class="sky-label" for="msg">Message</label>
  <textarea class="sky-textarea" id="msg" rows="4"></textarea>
</div>
<label class="sky-switch"><input type="checkbox" aria-label="Email me updates"></label>
```

## Layout for longer forms

For a two-column form on larger screens, put fields inside an auto grid. It will fall back to one column on phones:

```html
<div class="sky-auto-grid" style="--sky-min: 220px">
  <div class="sky-field">...first name...</div>
  <div class="sky-field">...last name...</div>
</div>
```

## Server-side checks still matter

Everything above runs in the visitor's browser, which anyone can change. Always check the data again on your server before using it, and never rely on the browser alone for passwords, payments or personal information.

## Summary

Wrap each control in `sky-field` with a real `label`, use correct `type` and `autocomplete` values, let the browser validate with HTML attributes, style the outcome with `sky-valid` and `sky-invalid`, and connect messages with `aria-describedby`.
