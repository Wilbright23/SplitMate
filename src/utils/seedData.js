import { daysAgoISO } from './date';

export const GROUP_CATEGORIES = [
  { id: 'trip', label: 'Trip / Travel', color: 'bg-sky-100 text-sky-700' },
  { id: 'home', label: 'Home / Apartment', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'food', label: 'Food & Dining', color: 'bg-amber-100 text-amber-700' },
  { id: 'event', label: 'Events & Party', color: 'bg-violet-100 text-violet-700' },
  { id: 'work', label: 'Work & Office', color: 'bg-indigo-100 text-indigo-700' },
  { id: 'other', label: 'Other', color: 'bg-slate-100 text-slate-700' },
];

export const AVATAR_COLORS = [
  'bg-emerald-600',
  'bg-sky-600',
  'bg-indigo-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-violet-600',
  'bg-teal-600',
  'bg-cyan-600',
];

export function getCategoryMeta(categoryId) {
  return GROUP_CATEGORIES.find((c) => c.id === categoryId) || GROUP_CATEGORIES[GROUP_CATEGORIES.length - 1];
}

// Builds clean, normalized initial demo state for SplitMate.
// NOTE: This is a frontend-only demo app. Demo passwords are stored in plain text
// in Local Storage strictly for demonstration — never do this in production apps.
export function createSeedState() {
  const usersById = {
    usr_alex: {
      id: 'usr_alex',
      name: 'Alex Morgan',
      email: 'alex@splitmate.demo',
      password: 'password123',
      avatarColor: 'bg-emerald-600',
      currency: 'USD',
      isRegistered: true,
      createdAt: daysAgoISO(60),
    },
    usr_sarah: {
      id: 'usr_sarah',
      name: 'Sarah Chen',
      email: 'sarah@splitmate.demo',
      password: 'password123',
      avatarColor: 'bg-sky-600',
      currency: 'USD',
      isRegistered: true,
      createdAt: daysAgoISO(58),
    },
    usr_john: {
      id: 'usr_john',
      name: 'John Patel',
      email: 'john@splitmate.demo',
      password: 'password123',
      avatarColor: 'bg-indigo-600',
      currency: 'USD',
      isRegistered: true,
      createdAt: daysAgoISO(55),
    },
    usr_maya: {
      id: 'usr_maya',
      name: 'Maya Lopez',
      email: 'maya@splitmate.demo',
      password: 'password123',
      avatarColor: 'bg-amber-600',
      currency: 'USD',
      isRegistered: true,
      createdAt: daysAgoISO(50),
    },
    usr_liam: {
      id: 'usr_liam',
      name: 'Liam Carter',
      email: 'liam@splitmate.demo',
      password: 'password123',
      avatarColor: 'bg-violet-600',
      currency: 'USD',
      isRegistered: true,
      createdAt: daysAgoISO(45),
    },
  };

  const groupsById = {
    grp_tahoe: {
      id: 'grp_tahoe',
      name: 'Lake Tahoe Weekend',
      description: 'Cabin rental, groceries, fuel, and ski passes for our weekend getaway.',
      category: 'trip',
      memberIds: ['usr_alex', 'usr_sarah', 'usr_john', 'usr_maya'],
      createdBy: 'usr_alex',
      createdAt: daysAgoISO(24),
      isMockDiscoverable: false,
    },
    grp_apt: {
      id: 'grp_apt',
      name: 'Maple Street Apt 4B',
      description: 'Monthly shared utilities, internet, groceries, and household supplies.',
      category: 'home',
      memberIds: ['usr_alex', 'usr_sarah', 'usr_liam'],
      createdBy: 'usr_sarah',
      createdAt: daysAgoISO(40),
      isMockDiscoverable: false,
    },
    grp_dinner: {
      id: 'grp_dinner',
      name: 'Friday Dinner Club',
      description: 'Weekly restaurant outings and dessert runs with friends.',
      category: 'food',
      memberIds: ['usr_alex', 'usr_john', 'usr_maya'],
      createdBy: 'usr_john',
      createdAt: daysAgoISO(18),
      isMockDiscoverable: false,
    },
    // Discoverable mock groups the current user can join from the Groups page.
    grp_concert: {
      id: 'grp_concert',
      name: 'Summer Music Fest',
      description: 'Open mock group for festival tickets, parking, and group merch.',
      category: 'event',
      memberIds: ['usr_sarah', 'usr_john', 'usr_liam'],
      createdBy: 'usr_sarah',
      createdAt: daysAgoISO(12),
      isMockDiscoverable: true,
    },
    grp_office: {
      id: 'grp_office',
      name: 'Design Team Lunches',
      description: 'Shared team lunch orders, coffee runs, and birthday cakes.',
      category: 'work',
      memberIds: ['usr_maya', 'usr_liam', 'usr_sarah'],
      createdBy: 'usr_maya',
      createdAt: daysAgoISO(10),
      isMockDiscoverable: true,
    },
  };

  const expensesById = {
    exp_1: {
      id: 'exp_1',
      groupId: 'grp_tahoe',
      description: 'Lakeside Cabin Booking (2 nights)',
      amount: 640.0,
      date: daysAgoISO(14),
      paidBy: 'usr_alex',
      splitType: 'equal',
      splits: [
        { userId: 'usr_alex', amount: 160.0 },
        { userId: 'usr_sarah', amount: 160.0 },
        { userId: 'usr_john', amount: 160.0 },
        { userId: 'usr_maya', amount: 160.0 },
      ],
      createdBy: 'usr_alex',
      createdAt: daysAgoISO(14),
    },
    exp_2: {
      id: 'exp_2',
      groupId: 'grp_tahoe',
      description: 'Road Trip Groceries & Snacks',
      amount: 185.0,
      date: daysAgoISO(12),
      paidBy: 'usr_sarah',
      splitType: 'equal',
      splits: [
        { userId: 'usr_alex', amount: 46.25 },
        { userId: 'usr_sarah', amount: 46.25 },
        { userId: 'usr_john', amount: 46.25 },
        { userId: 'usr_maya', amount: 46.25 },
      ],
      createdBy: 'usr_sarah',
      createdAt: daysAgoISO(12),
    },
    exp_3: {
      id: 'exp_3',
      groupId: 'grp_tahoe',
      description: 'SUV Fuel & Highway Tolls',
      amount: 96.0,
      date: daysAgoISO(10),
      paidBy: 'usr_john',
      splitType: 'percentage',
      splits: [
        { userId: 'usr_alex', amount: 28.8, percentage: 30 },
        { userId: 'usr_sarah', amount: 28.8, percentage: 30 },
        { userId: 'usr_john', amount: 19.2, percentage: 20 },
        { userId: 'usr_maya', amount: 19.2, percentage: 20 },
      ],
      createdBy: 'usr_john',
      createdAt: daysAgoISO(10),
    },
    exp_4: {
      id: 'exp_4',
      groupId: 'grp_apt',
      description: 'Fiber Internet & Electricity Bill',
      amount: 210.0,
      date: daysAgoISO(9),
      paidBy: 'usr_sarah',
      splitType: 'equal',
      splits: [
        { userId: 'usr_alex', amount: 70.0 },
        { userId: 'usr_sarah', amount: 70.0 },
        { userId: 'usr_liam', amount: 70.0 },
      ],
      createdBy: 'usr_sarah',
      createdAt: daysAgoISO(9),
    },
    exp_5: {
      id: 'exp_5',
      groupId: 'grp_apt',
      description: 'Costco Household Supplies',
      amount: 142.5,
      date: daysAgoISO(6),
      paidBy: 'usr_alex',
      splitType: 'exact',
      splits: [
        { userId: 'usr_alex', amount: 42.5 },
        { userId: 'usr_sarah', amount: 55.0 },
        { userId: 'usr_liam', amount: 45.0 },
      ],
      createdBy: 'usr_alex',
      createdAt: daysAgoISO(6),
    },
    exp_6: {
      id: 'exp_6',
      groupId: 'grp_dinner',
      description: 'Sushi Night at Harbor Kitchen',
      amount: 156.0,
      date: daysAgoISO(4),
      paidBy: 'usr_john',
      splitType: 'exact',
      splits: [
        { userId: 'usr_alex', amount: 58.0 },
        { userId: 'usr_john', amount: 48.0 },
        { userId: 'usr_maya', amount: 50.0 },
      ],
      createdBy: 'usr_john',
      createdAt: daysAgoISO(4),
    },
    exp_7: {
      id: 'exp_7',
      groupId: 'grp_dinner',
      description: 'Artisan Gelato & Coffee',
      amount: 39.0,
      date: daysAgoISO(2),
      paidBy: 'usr_alex',
      splitType: 'equal',
      splits: [
        { userId: 'usr_alex', amount: 13.0 },
        { userId: 'usr_john', amount: 13.0 },
        { userId: 'usr_maya', amount: 13.0 },
      ],
      createdBy: 'usr_alex',
      createdAt: daysAgoISO(2),
    },
    exp_8: {
      id: 'exp_8',
      groupId: 'grp_concert',
      description: 'Early Bird Festival Parking Pass',
      amount: 90.0,
      date: daysAgoISO(5),
      paidBy: 'usr_sarah',
      splitType: 'equal',
      splits: [
        { userId: 'usr_sarah', amount: 30.0 },
        { userId: 'usr_john', amount: 30.0 },
        { userId: 'usr_liam', amount: 30.0 },
      ],
      createdBy: 'usr_sarah',
      createdAt: daysAgoISO(5),
    },
  };

  const settlementsById = {
    set_1: {
      id: 'set_1',
      groupId: 'grp_tahoe',
      fromUserId: 'usr_maya',
      toUserId: 'usr_alex',
      amount: 100.0,
      date: daysAgoISO(7),
      note: 'Partial payment via bank transfer',
      createdBy: 'usr_maya',
      createdAt: daysAgoISO(7),
    },
    set_2: {
      id: 'set_2',
      groupId: 'grp_apt',
      fromUserId: 'usr_liam',
      toUserId: 'usr_sarah',
      amount: 25.0,
      date: daysAgoISO(3),
      note: 'Towards utilities bill',
      createdBy: 'usr_liam',
      createdAt: daysAgoISO(3),
    },
  };

  return {
    auth: {
      usersById,
      userIds: Object.keys(usersById),
      currentUserId: null, // User starts logged out so Login/Register flow is easy to experience.
      preferredCurrency: 'USD',
    },
    groups: {
      byId: groupsById,
      allIds: Object.keys(groupsById),
    },
    expenses: {
      byId: expensesById,
      allIds: Object.keys(expensesById),
    },
    settlements: {
      byId: settlementsById,
      allIds: Object.keys(settlementsById),
    },
  };
}
