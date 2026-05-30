import emailjs from '@emailjs/browser';
import { supabase } from './supabase';

export type EvaluationFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  sector: string;
  city: string;
  hasWebsite: 'yes' | 'no' | '';
  currentWebsite: string;
  socialMedia: string;
  hasLogo: 'yes' | 'no' | '';
  projectType: 'modernisation' | 'conception' | '';
  package: string;
  projectGoals: string[];
  message: string;
  visualInspirations: string;
  files: File[];
};

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
      (
        Number(c) ^
        (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))
      ).toString(16),
    );
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function toSafeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function submitEvaluation(data: EvaluationFormData): Promise<void> {
  // 1. Générer l'id côté frontend pour éviter un SELECT sur leads (RLS)
  const leadId = generateUUID();

  const { error: insertError } = await supabase
    .from('leads')
    .insert({
      id: leadId,
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone: data.phone,
      company_name: data.companyName,
      sector: data.sector,
      city: data.city,
      website_url: data.hasWebsite === 'yes' ? data.currentWebsite : null,
      has_website: data.hasWebsite === 'yes',
      social_links: data.socialMedia || null,
      has_logo: data.hasLogo === 'yes',
      project_type: data.projectType || null,
      selected_package: data.package || null,
      needs: data.projectGoals.length > 0 ? data.projectGoals : null,
      problems: null,
      message: data.message || null,
      inspiration_links: data.visualInspirations || null,
      files: [],
      status: 'new',
    });

  if (insertError) {
    console.error('[Supabase] Erreur insertion lead:', insertError);
    throw new Error("Une erreur est survenue lors de l'envoi. Veuillez réessayer.");
  }

  // 2. Uploader les fichiers et mettre à jour leads.files
  type StoredFile = { name: string; type: string; size: number; path: string; url: string };
  const uploadedFiles: StoredFile[] = [];

  for (const file of data.files) {
    const timestamp = Date.now();
    const safeName = toSafeFileName(file.name);
    const storagePath = `leads/${leadId}/${timestamp}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('lead-files')
      .upload(storagePath, file, { contentType: file.type });

    if (uploadError) {
      console.error('[Supabase Storage] Erreur upload:', file.name, uploadError);
      throw new Error(`Échec de l'envoi du fichier "${file.name}". Veuillez réessayer.`);
    }

    const { data: publicData } = supabase.storage
      .from('lead-files')
      .getPublicUrl(storagePath);

    uploadedFiles.push({
      name: file.name,
      type: file.type,
      size: file.size,
      path: storagePath,
      url: publicData.publicUrl,
    });
  }

  if (uploadedFiles.length > 0) {
    const { error: updateError } = await supabase
      .from('leads')
      .update({ files: uploadedFiles })
      .eq('id', leadId);

    if (updateError) {
      console.error('[Supabase] Erreur mise à jour files:', updateError);
      throw new Error("Une erreur est survenue lors de la mise à jour des fichiers. Veuillez réessayer.");
    }
  }

  // 3. Envoi courriel
  const fileList = uploadedFiles.length > 0
    ? uploadedFiles.map((f) => `• ${f.name} (${(f.size / 1024 / 1024).toFixed(2)} Mo)\n  ${f.url}`).join('\n')
    : 'Aucun fichier joint';

  const body = `
=== COORDONNÉES ===
Prénom : ${data.firstName}
Nom : ${data.lastName}
Courriel : ${data.email}
Téléphone : ${data.phone}

=== ENTREPRISE ===
Nom de l'entreprise : ${data.companyName}
Secteur d'activité : ${data.sector}
Ville : ${data.city}
Site web existant : ${data.hasWebsite === 'yes' ? 'Oui' : 'Non'}
${data.hasWebsite === 'yes' ? `Site web actuel : ${data.currentWebsite || 'Non précisé'}` : ''}
Réseaux sociaux : ${data.socialMedia || 'Non précisé'}
Possède déjà un logo : ${data.hasLogo === 'yes' ? 'Oui' : 'Non'}

=== BESOINS ===
Type de projet : ${data.projectType === 'modernisation' ? 'Modernisation' : 'Conception'}
Forfait choisi : ${data.package}
Objectifs : ${data.projectGoals.join(', ') || 'Non précisé'}

=== DÉTAILS ===
Message : ${data.message || 'Aucun'}
Inspirations visuelles : ${data.visualInspirations || 'Aucune'}

=== FICHIERS JOINTS ===
${fileList}
`.trim();

  try {
    await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      {
        subject: "Nouvelle demande d'évaluation gratuite — Signa",
        from_name: `${data.firstName} ${data.lastName}`.trim(),
        from_email: data.email,
        message: body,
      },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
    );
  } catch (emailError) {
    console.error('[EmailJS] Erreur envoi courriel:', emailError);
  }
}
