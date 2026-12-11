// The demo tenant (a fictional Jaipur event company), its staff and its clients.
import { daysFromNow } from '../lib/format'
import type { Client, Company, Staff } from './types'

export const company: Company = {
  product: 'Event Manager',
  name: 'Kesariya Events Pvt. Ltd.',
  short: 'Kesariya Events',
  address: 'B-14, Ashok Marg, C-Scheme, Jaipur, Rajasthan 302001',
  city: 'Jaipur',
  state: 'Rajasthan',
  stateCode: '08',
  gstin: '08AAKCK4821M1Z3',
  pan: 'AAKCK4821M',
  sac: '998596',
  phone: '+91 141 400 2290',
  email: 'hello@kesariyaevents.in',
  currentStaffId: 'st1',
}

export const staff: Staff[] = [
  { id: 'st1', name: 'Ananya Rathore', role: 'Founder & Admin', dept: 'Management', phone: '+91 98290 11001', email: 'ananya@kesariyaevents.in', salary: 250000, joined: daysFromNow(-2900) },
  { id: 'st2', name: 'Rohan Mehta', role: 'Sales Manager', dept: 'Sales', phone: '+91 98290 11002', email: 'rohan@kesariyaevents.in', salary: 95000, joined: daysFromNow(-1800) },
  { id: 'st3', name: 'Priya Nair', role: 'Sales Executive', dept: 'Sales', phone: '+91 98290 11003', email: 'priya@kesariyaevents.in', salary: 48000, joined: daysFromNow(-620) },
  { id: 'st4', name: 'Kabir Sethi', role: 'Senior Event Planner', dept: 'Planning', phone: '+91 98290 11004', email: 'kabir@kesariyaevents.in', salary: 110000, joined: daysFromNow(-2100) },
  { id: 'st5', name: 'Neha Joshi', role: 'Event Planner', dept: 'Planning', phone: '+91 98290 11005', email: 'neha@kesariyaevents.in', salary: 72000, joined: daysFromNow(-1300) },
  { id: 'st6', name: 'Arjun Shekhawat', role: 'Event Planner', dept: 'Planning', phone: '+91 98290 11006', email: 'arjun@kesariyaevents.in', salary: 70000, joined: daysFromNow(-1150) },
  { id: 'st7', name: 'Sneha Kulkarni', role: 'Design Lead', dept: 'Design', phone: '+91 98290 11007', email: 'sneha@kesariyaevents.in', salary: 85000, joined: daysFromNow(-1500) },
  { id: 'st8', name: 'Imran Qureshi', role: 'Procurement & Rentals', dept: 'Procurement', phone: '+91 98290 11008', email: 'imran@kesariyaevents.in', salary: 52000, joined: daysFromNow(-980) },
  { id: 'st9', name: 'Vikram Choudhary', role: 'Operations Manager', dept: 'Operations', phone: '+91 98290 11009', email: 'vikram@kesariyaevents.in', salary: 90000, joined: daysFromNow(-1700) },
  { id: 'st10', name: 'Pooja Agarwal', role: 'Accounts Manager', dept: 'Accounts', phone: '+91 98290 11010', email: 'pooja@kesariyaevents.in', salary: 68000, joined: daysFromNow(-1400) },
  { id: 'st11', name: 'Deepak Meena', role: 'Crew Lead', dept: 'Operations', phone: '+91 98290 11011', email: 'deepak@kesariyaevents.in', salary: 38000, joined: daysFromNow(-1250) },
  { id: 'st12', name: 'Ravi Saini', role: 'Logistics Coordinator', dept: 'Operations', phone: '+91 98290 11012', email: 'ravi@kesariyaevents.in', salary: 42000, joined: daysFromNow(-760) },
  { id: 'st13', name: 'Farah Siddiqui', role: 'Client Relations', dept: 'Sales', phone: '+91 98290 11013', email: 'farah@kesariyaevents.in', salary: 46000, joined: daysFromNow(-540) },
  { id: 'st14', name: 'Manoj Kumawat', role: 'Set-up Crew', dept: 'Operations', phone: '+91 98290 11014', email: 'manoj@kesariyaevents.in', salary: 26000, joined: daysFromNow(-430) },
]

export const clients: Client[] = [
  {
    id: 'cl1', name: 'Riya Sharma', partner: 'Kunal Malhotra', type: 'Wedding', phone: '+91 98110 24567', email: 'riya.sharma@gmail.com', city: 'New Delhi', since: daysFromNow(-75), source: 'Instagram', budget: 8500000, guests: 350,
    preferences: ['Royal Rajasthani theme', 'Marigold & rani pink', 'Lakeside sangeet', 'Jain food counter', 'Sufi night'],
    family: [{ name: 'Alok Sharma', relation: "Bride's father", phone: '+91 98110 24500' }, { name: 'Neelam Malhotra', relation: "Groom's mother", phone: '+91 98111 37820' }],
    contractSigned: true,
  },
  {
    id: 'cl2', name: 'Ishita Verma', partner: 'Dev Khanna', type: 'Wedding', phone: '+91 98200 55123', email: 'ishita.verma@outlook.com', city: 'Mumbai', since: daysFromNow(-140), source: 'Referral', budget: 7800000, guests: 260,
    preferences: ['Desert boho', 'Terracotta & ivory', 'Folk musicians', 'Sunset pheras'],
    family: [{ name: 'Sunil Verma', relation: "Bride's father", phone: '+91 98200 55100' }, { name: 'Ritika Khanna', relation: "Groom's sister", phone: '+91 98201 77345' }],
    contractSigned: true,
  },
  {
    id: 'cl3', name: 'Aditi Rao', partner: 'Siddharth Jain', type: 'Wedding', phone: '+91 99280 33456', email: 'aditi.rao@gmail.com', city: 'Jaipur', since: daysFromNow(-200), source: 'Website', budget: 12000000, guests: 450,
    preferences: ['Pastel floral', 'Blush & sage', 'Palace courtyard mehendi', 'Live Rajasthani thali'],
    family: [{ name: 'Mohan Rao', relation: "Bride's father", phone: '+91 99280 33400' }, { name: 'Kamla Jain', relation: "Groom's mother", phone: '+91 99281 40012' }],
    contractSigned: true,
  },
  {
    id: 'cl4', name: 'Meera Iyer', partner: 'Rahul Desai', type: 'Wedding', phone: '+91 98330 61234', email: 'meera.iyer@gmail.com', city: 'Mumbai', since: daysFromNow(-48), source: 'Wedding portal', budget: 5500000, guests: 180,
    preferences: ['Beach boho', 'White & teal', 'Sunset ceremony', 'Goan seafood + veg Konkani menu'],
    family: [{ name: 'Lakshmi Iyer', relation: "Bride's mother", phone: '+91 98330 61200' }, { name: 'Prakash Desai', relation: "Groom's father", phone: '+91 98331 90876' }],
    contractSigned: true,
  },
  {
    id: 'cl5', name: 'Zoya Khan', partner: 'Arman Mirza', type: 'Wedding', phone: '+91 99500 71234', email: 'zoya.khan@gmail.com', city: 'Jaipur', since: daysFromNow(-20), source: 'Referral', budget: 7000000, guests: 500,
    preferences: ['Mughal garden', 'Emerald & gold', 'Qawwali night', 'Awadhi menu'],
    family: [{ name: 'Rehana Khan', relation: "Bride's mother", phone: '+91 99500 71200' }],
    contractSigned: true,
  },
  {
    id: 'cl6', name: 'Harpreet Kaur', partner: 'Gurpreet Singh Bedi', type: 'Wedding', phone: '+91 98150 42345', email: 'harpreet.kaur@gmail.com', city: 'Ludhiana', since: daysFromNow(-90), source: 'Instagram', budget: 4500000, guests: 400,
    preferences: ['Anand Karaj at gurudwara', 'Phulkari colours', 'Bhangra DJ night', 'Punjabi dhaba counters'],
    family: [{ name: 'Jaswant Singh', relation: "Bride's father", phone: '+91 98150 42300' }],
    contractSigned: true,
  },
  {
    id: 'cl7', name: 'Lakshmi Menon', partner: 'Karthik Subramanian', type: 'Wedding', phone: '+91 98450 81234', email: 'lakshmi.menon@gmail.com', city: 'Bengaluru', since: daysFromNow(-60), source: 'Google Ads', budget: 6200000, guests: 300,
    preferences: ['Temple traditional', 'Gold & maroon', 'Nadaswaram', 'Banana-leaf sadya'],
    family: [{ name: 'Gopal Menon', relation: "Bride's father", phone: '+91 98450 81200' }],
    contractSigned: true,
  },
  {
    id: 'cl8', name: 'Shreya Goyal', partner: 'Nikhil Goyal', type: 'Birthday', phone: '+91 98290 64321', email: 'shreya.goyal@gmail.com', city: 'Jaipur', since: daysFromNow(-35), source: 'Instagram', budget: 850000, guests: 120,
    preferences: ["Aarohi's 1st birthday", 'Jungle safari theme', 'Pastel balloons', 'Kids play zone'],
    family: [{ name: 'Nikhil Goyal', relation: 'Father', phone: '+91 98290 64300' }],
    contractSigned: true,
  },
  {
    id: 'cl9', name: 'Sanjay Mehra', org: 'FinEdge Forum', type: 'Conference', phone: '+91 98100 92345', email: 'sanjay@finedgeforum.in', city: 'New Delhi', since: daysFromNow(-8), source: 'Website', budget: 6500000, guests: 600,
    preferences: ['2-day summit', 'Awards night', 'Live streaming', 'Sponsor booths'],
    family: [{ name: 'Rachna Bose', relation: 'Event manager (client side)', phone: '+91 98100 92300' }],
    contractSigned: true,
  },
  {
    id: 'cl10', name: 'Alok Tiwari', org: 'Zenith Pharma Ltd.', type: 'Corporate', phone: '+91 98250 13579', email: 'alok.tiwari@zenithpharma.co.in', city: 'Ahmedabad', since: daysFromNow(-120), source: 'Referral', budget: 2800000, guests: 180,
    preferences: ['Dealer meet', 'Lake-view gala dinner', 'Award ceremony'],
    family: [{ name: 'Meenal Shah', relation: 'Admin (client side)', phone: '+91 98250 13500' }],
    contractSigned: true,
  },
  {
    id: 'cl11', name: 'Sunita Kapoor', partner: 'Rajiv Kapoor', type: 'Anniversary', phone: '+91 98290 24680', email: 'sunita.kapoor@yahoo.com', city: 'Jaipur', since: daysFromNow(-80), source: 'Phone', budget: 900000, guests: 150,
    preferences: ['25th anniversary', 'Silver & white', 'Retro Bollywood band'],
    family: [{ name: 'Aakash Kapoor', relation: 'Son', phone: '+91 98290 24600' }],
    contractSigned: true,
  },
  {
    id: 'cl12', name: 'Karan Bhatia', org: 'Nimbus Technologies Pvt. Ltd.', type: 'Corporate', phone: '+91 98450 36912', email: 'karan.bhatia@nimbustech.in', city: 'Bengaluru', since: daysFromNow(-55), source: 'Website', budget: 3800000, guests: 220,
    preferences: ['3-day annual offsite', 'Team-building', 'Awards night', 'Desert safari'],
    family: [{ name: 'Divya Rao', relation: 'HR (client side)', phone: '+91 98450 36900' }],
    contractSigned: true,
  },
]
