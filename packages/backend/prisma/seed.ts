import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@cursorcraft.dev' },
    update: {},
    create: {
      email: 'admin@cursorcraft.dev',
      name: 'Admin User',
      hashedPassword: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    },
  })

  const editorUser = await prisma.user.upsert({
    where: { email: 'editor@cursorcraft.dev' },
    update: {},
    create: {
      email: 'editor@cursorcraft.dev',
      name: 'Editor User',
      hashedPassword: await bcrypt.hash('editor123', 10),
      role: 'EDITOR',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=editor',
    },
  })

  const viewerUser = await prisma.user.upsert({
    where: { email: 'viewer@cursorcraft.dev' },
    update: {},
    create: {
      email: 'viewer@cursorcraft.dev',
      name: 'Viewer User',
      hashedPassword: await bcrypt.hash('viewer123', 10),
      role: 'VIEWER',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=viewer',
    },
  })

  // Create sample documents
  const sampleDoc1 = await prisma.document.create({
    data: {
      title: 'Welcome to CursorCraft',
      slug: 'welcome-to-cursorcraft',
      contentText: `# Welcome to CursorCraft!

This is a **real-time collaborative document editor**. You can:

- ✨ Edit documents together with multiple users
- 👀 See other users' cursors in real-time
- 💬 Add comments and collaborate
- 🔄 Track document history and changes

## Getting Started

1. **Create a new document** from the dashboard
2. **Share the link** with your team
3. **Start collaborating** in real-time!

## Features

### Real-time Collaboration
- Multiple users can edit simultaneously
- Live cursor tracking
- Instant updates across all connected users

### Comments & Discussions
- Add inline comments
- Threaded discussions
- Resolve comments when done

### Version Control
- Track all changes
- See edit history
- Restore previous versions

Enjoy collaborating with your team! 🚀`,
      contentHtml: `<h1>Welcome to CursorCraft!</h1>
<p>This is a <strong>real-time collaborative document editor</strong>. You can:</p>
<ul>
<li>✨ Edit documents together with multiple users</li>
<li>👀 See other users' cursors in real-time</li>
<li>💬 Add comments and collaborate</li>
<li>🔄 Track document history and changes</li>
</ul>
<h2>Getting Started</h2>
<ol>
<li><strong>Create a new document</strong> from the dashboard</li>
<li><strong>Share the link</strong> with your team</li>
<li><strong>Start collaborating</strong> in real-time!</li>
</ol>
<h2>Features</h2>
<h3>Real-time Collaboration</h3>
<ul>
<li>Multiple users can edit simultaneously</li>
<li>Live cursor tracking</li>
<li>Instant updates across all connected users</li>
</ul>
<h3>Comments & Discussions</h3>
<ul>
<li>Add inline comments</li>
<li>Threaded discussions</li>
<li>Resolve comments when done</li>
</ul>
<h3>Version Control</h3>
<ul>
<li>Track all changes</li>
<li>See edit history</li>
<li>Restore previous versions</li>
</ul>
<p>Enjoy collaborating with your team! 🚀</p>`,
      version: 1,
      public: true,
      createdBy: adminUser.id,
    },
  })

  const sampleDoc2 = await prisma.document.create({
    data: {
      title: 'Project Roadmap',
      slug: 'project-roadmap',
      contentText: `# Project Roadmap 2024

## Q1 2024
- [x] **Core Infrastructure**: Set up backend API and database
- [x] **Authentication**: Implement user auth and authorization
- [x] **Real-time Sync**: WebSocket integration for live collaboration
- [ ] **Editor Integration**: Monaco editor with multi-cursor support

## Q2 2024
- [ ] **Advanced Features**: Rich text editing, formatting options
- [ ] **Mobile Support**: Responsive design and mobile apps
- [ ] **Performance**: Optimization and caching improvements
- [ ] **API v2**: Enhanced API with more features

## Q3 2024
- [ ] **Enterprise Features**: SSO, advanced permissions
- [ ] **Integrations**: Slack, Microsoft Teams, Google Drive
- [ ] **Analytics**: Usage tracking and insights
- [ ] **Templates**: Document templates and workflows

## Q4 2024
- [ ] **AI Features**: Smart suggestions, auto-completion
- [ ] **Advanced Collaboration**: Voice chat, video integration
- [ ] **Security**: Enhanced security features and compliance
- [ ] **Scale**: Performance improvements for large teams

## Future Plans
- Advanced version control with branching
- Real-time collaborative cursors with user colors
- Document templates and workflows
- Advanced search and filtering
- Export to multiple formats
- Offline mode with sync`,
      version: 1,
      public: false,
      createdBy: editorUser.id,
    },
  })

  const sampleDoc3 = await prisma.document.create({
    data: {
      title: 'Meeting Notes Template',
      slug: 'meeting-notes-template',
      contentText: `# Meeting Notes

**Date**: [Insert Date]  
**Time**: [Insert Time]  
**Location**: [Insert Location/Virtual Meeting Link]  
**Attendees**: [List attendees]

---

## Agenda
1. [Topic 1]
2. [Topic 2]
3. [Topic 3]

---

## Discussion Points

### [Topic 1]
- **Key Points**: 
- **Decisions Made**: 
- **Action Items**: 

### [Topic 2]
- **Key Points**: 
- **Decisions Made**: 
- **Action Items**: 

### [Topic 3]
- **Key Points**: 
- **Decisions Made**: 
- **Action Items**: 

---

## Action Items Summary

| Task | Owner | Due Date | Status |
|------|--------|-----------|---------|
| [Task 1] | [Person] | [Date] | [Status] |
| [Task 2] | [Person] | [Date] | [Status] |
| [Task 3] | [Person] | [Date] | [Status] |

---

## Next Meeting
**Date**: [Insert Date]  
**Time**: [Insert Time]  
**Agenda**: [Brief agenda for next meeting]

---

## Notes
[Additional notes, follow-ups, or important information]`,
      version: 1,
      public: true,
      createdBy: adminUser.id,
    },
  })

  // Add some sample edits
  await prisma.edit.createMany({
    data: [
      {
        documentId: sampleDoc1.id,
        userId: adminUser.id,
        editType: 'INSERT',
        contentDelta: '{"ops":[{"insert":"Welcome to CursorCraft!\\n\\n"}]}',
        version: 1,
        timestamp: new Date('2024-01-15T10:00:00Z'),
      },
      {
        documentId: sampleDoc1.id,
        userId: editorUser.id,
        editType: 'INSERT',
        contentDelta: '{"ops":[{"retain":42,"insert":"This is a collaborative document.\\n"}]}',
        version: 2,
        timestamp: new Date('2024-01-15T10:05:00Z'),
      },
    ],
  })

  // Add sample comments
  await prisma.comment.createMany({
    data: [
      {
        documentId: sampleDoc1.id,
        userId: editorUser.id,
        text: 'Great introduction! Maybe we should add more technical details about the real-time features?',
        position: JSON.stringify({ line: 8, character: 15 }),
        createdAt: new Date('2024-01-15T10:30:00Z'),
        resolved: false,
      },
      {
        documentId: sampleDoc2.id,
        userId: viewerUser.id,
        text: 'Should we consider adding a mobile app to the roadmap?',
        position: JSON.stringify({ line: 15, character: 5 }),
        createdAt: new Date('2024-01-16T14:20:00Z'),
        resolved: false,
      },
    ],
  })

  // Add some presence data (will be updated in real-time)
  await prisma.presence.createMany({
    data: [
      {
        documentId: sampleDoc1.id,
        userId: adminUser.id,
        online: true,
        color: '#FF6B6B',
        lastSeen: new Date(),
      },
      {
        documentId: sampleDoc1.id,
        userId: editorUser.id,
        online: true,
        color: '#4ECDC4',
        lastSeen: new Date(),
      },
    ],
  })

  console.log('Seeding finished.')
  console.log('Created users:', { admin: adminUser.email, editor: editorUser.email, viewer: viewerUser.email })
  console.log('Created documents:', sampleDoc1.title, sampleDoc2.title, sampleDoc3.title)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
