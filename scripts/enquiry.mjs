import { site } from '../src/data/site.js';

export function enquiryPage() {
  return `<div class="wrap enquiry-layout">
    <header class="enquiry-heading">
      <p class="eyebrow">Enquiries</p><h1>Work <i>with me.</i></h1>
      <p>Tell me about your project.</p>
      <a class="text-link enquiry-email" href="mailto:${site.email}">${site.email}</a>
    </header>
    <div class="enquiry-body">
      <noscript><style>#enquiry-form { display: none }</style><p>Please use the email address alongside the form to contact Cinìa.</p></noscript>
      <form id="enquiry-form">
        <fieldset>
          <legend>Your details</legend>
          <p class="required-note">An asterisk marks a required field.</p>
          <div class="fields">
            <label>Name <span aria-hidden="true">*</span><input name="name" autocomplete="name" required maxlength="120"></label>
            <label>Email <span aria-hidden="true">*</span><input name="email" type="email" autocomplete="email" required maxlength="254"></label>
            <label>Phone / WhatsApp <input name="phone" type="tel" autocomplete="tel" maxlength="50"></label>
            <label>Brand / company <input name="company" autocomplete="organization" maxlength="160"></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>The project</legend>
          <div class="fields">
            <label class="wide">Project type <span aria-hidden="true">*</span>
              <select name="type" required><option value="">Choose a service</option>${site.services.map(service => `<option>${service}</option>`).join('')}<option>Other enquiry</option></select>
            </label>
            <label>Dates <input name="dates" placeholder="Dates or a rough window" maxlength="160"></label>
            <label>Location <input name="location" placeholder="City, studio or remote" maxlength="160"></label>
            <label class="wide">Budget <span class="optional">(optional)</span><input name="budget" placeholder="Amount and currency" maxlength="100"></label>
            <label class="wide">Project description <span aria-hidden="true">*</span><textarea name="description" rows="4" required maxlength="6000"></textarea></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>References</legend>
          <label class="file-zone" id="drop-zone">
            <span class="file-label">Drop moodboards or references here</span>
            <span class="file-help"><span class="text-link">Choose files</span> &nbsp; · &nbsp; Images or PDFs</span>
            <input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf" aria-label="Add moodboards, references and images">
          </label>
          <p class="file-status" id="file-status" aria-live="polite"></p>
          <ul class="attachment-list" id="attachments" aria-label="Attached references"></ul>
          <label>Links <textarea name="links" rows="2" placeholder="One link per line" maxlength="2500"></textarea></label>
        </fieldset>
        <div class="submit-line"><button class="solid-button" type="submit" disabled>Preview enquiry</button><p>Form preview. Your details and files stay in this browser.</p></div>
      </form>
      <section id="thanks" class="thanks" hidden aria-labelledby="thanks-title">
        <p class="eyebrow">Enquiry preview</p>
        <h2 id="thanks-title" tabindex="-1">Thank <i>you.</i></h2>
        <p>Your enquiry is ready to send. Open your email app to send the details to Cinìa and attach any references.</p>
        <div class="thanks-actions"><a class="solid-button" id="draft-email" href="mailto:${site.email}">Open email draft</a><button type="button" class="text-link" id="edit-enquiry">Edit enquiry</button></div>
      </section>
    </div>
  </div>`;
}
