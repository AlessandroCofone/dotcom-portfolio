/**
 * CONTACTS — two separate groups: Dotcom and Dopamine Studio.
 * ---------------------------------------------------------------------------
 * Every value below is a DEMO placeholder (example.com is a reserved demo
 * domain). Replace `value` (the visible text) and `href` (the real link).
 *
 * href examples:  'mailto:name@domain.com'   'https://…'   'tel:+39…'
 * Leave href '' to show a line as plain text (not clickable).
 * Add or remove lines freely.
 */
export const contactGroups = [
  {
    id: 'dotcom',
    title: 'Dotcom',
    note: '3D Artist · Rome, Italy',
    links: [
      { label: 'Email', value: 'michelapotena1@gmail.com', href: 'mailto:michelapotena1@gmail.com' },
      { label: 'ArtStation', value: 'artstation.com/michdotcom', href: 'https://www.artstation.com/michdotcom' },
      { label: 'Portfolio', value: 'user-5364354.artstation.com', href: 'https://user-5364354.artstation.com/' },
      { label: 'Sketchfab', value: 'sketchfab.com/michelapotena1', href: 'https://sketchfab.com/michelapotena1' },
    ],
  },
  {
    id: 'dopamine',
    title: 'Dopamine Studio',
    note: 'Digital studio · Rome',
    links: [
      { label: 'Email', value: 'hello@dopaminestudio.io', href: 'mailto:hello@dopaminestudio.io' },
      { label: 'Website', value: 'dopaminestudio.io', href: 'https://dopaminestudio.io/' },
    ],
  },
];
