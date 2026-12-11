// External partners the company books and pays (Vendor Management module).
import { inputDate } from '../lib/format'
import type { Vendor } from './types'

export const vendors: Vendor[] = [
  { id: 'vd1', name: 'Annapurna Caterers', category: 'Catering', city: 'Jaipur', contact: 'Suresh Agarwal', phone: '+91 94140 10001', rating: 4.7, reviews: 212, rate: '₹1,600–2,400 / plate', events: 148, onTime: 97 },
  { id: 'vd2', name: 'Shahi Rasoi Caterers', category: 'Catering', city: 'Udaipur', contact: 'Mahendra Paliwal', phone: '+91 94140 10002', rating: 4.5, reviews: 98, rate: '₹1,800–3,000 / plate', events: 76, onTime: 94 },
  { id: 'vd3', name: 'Coastal Spice Kitchen', category: 'Catering', city: 'Goa', contact: 'Joanna D’Souza', phone: '+91 98220 10003', rating: 4.4, reviews: 61, rate: '₹1,500–2,600 / plate', events: 44, onTime: 93 },
  { id: 'vd4', name: 'Gulmohar Decor Studio', category: 'Decor', city: 'Jaipur', contact: 'Ritu Bhargava', phone: '+91 94140 10004', rating: 4.8, reviews: 176, rate: 'From ₹6,00,000 / event', events: 131, onTime: 98,
    blocked: [
      { day: inputDate(5), reason: 'Another client: wedding in Ajmer' },
      { day: inputDate(27), reason: 'Workshop stock-take' },
    ],
  },
  { id: 'vd5', name: 'Phoolwari Florists', category: 'Florist', city: 'Jaipur', contact: 'Ramesh Mali', phone: '+91 94140 10005', rating: 4.6, reviews: 88, rate: 'From ₹85,000 / event', events: 102, onTime: 96 },
  { id: 'vd6', name: 'Pixel Kahani Studios', category: 'Photography', city: 'Jaipur', contact: 'Aditya Rawat', phone: '+91 94140 10006', rating: 4.9, reviews: 240, rate: '₹2,50,000 / 3 days', events: 167, onTime: 99 },
  { id: 'vd7', name: 'Golden Hour Films', category: 'Photography', city: 'Udaipur', contact: 'Karan Purohit', phone: '+91 94140 10007', rating: 4.7, reviews: 130, rate: '₹3,20,000 / 3 days', events: 88, onTime: 97 },
  { id: 'vd8', name: 'DJ Beats by Raj', category: 'DJ & Sound', city: 'Jaipur', contact: 'Raj Malhotra', phone: '+91 94140 10008', rating: 4.6, reviews: 154, rate: '₹75,000 / night', events: 210, onTime: 95 },
  { id: 'vd9', name: 'Roshni Lights & Sound', category: 'Lighting', city: 'Jaipur', contact: 'Firoz Khan', phone: '+91 94140 10009', rating: 4.5, reviews: 120, rate: 'From ₹1,40,000 / event', events: 143, onTime: 94 },
  { id: 'vd10', name: 'Rajputana Travels', category: 'Transport', city: 'Jaipur', contact: 'Bhanwar Singh', phone: '+91 94140 10010', rating: 4.4, reviews: 95, rate: '₹4,500 / car / day', events: 188, onTime: 92 },
  { id: 'vd11', name: 'Henna by Heena', category: 'Mehendi', city: 'Jaipur', contact: 'Heena Parveen', phone: '+91 94140 10011', rating: 4.8, reviews: 210, rate: '₹350 / guest', events: 160, onTime: 98 },
  { id: 'vd12', name: 'Glam by Sana', category: 'Makeup', city: 'Jaipur', contact: 'Sana Ali', phone: '+91 94140 10012', rating: 4.7, reviews: 143, rate: '₹45,000 / bride', events: 119, onTime: 97 },
  { id: 'vd13', name: 'Shamiana Tent House', category: 'Tent & Furniture', city: 'Jaipur', contact: 'Govind Kumawat', phone: '+91 94140 10013', rating: 4.3, reviews: 77, rate: 'Chairs ₹40 / day', events: 240, onTime: 91, rentalSupplier: true },
  { id: 'vd14', name: 'Royal Rentals & Props', category: 'Tent & Furniture', city: 'Udaipur', contact: 'Dinesh Jain', phone: '+91 94140 10014', rating: 4.5, reviews: 64, rate: 'Props from ₹2,000 / day', events: 96, onTime: 95, rentalSupplier: true },
  { id: 'vd15', name: 'Dhol Baaje Band', category: 'Entertainment', city: 'Jaipur', contact: 'Lakhan Bhat', phone: '+91 94140 10015', rating: 4.6, reviews: 101, rate: '₹55,000 / baraat', events: 175, onTime: 96 },
  { id: 'vd16', name: 'Sufi Sur Ensemble', category: 'Entertainment', city: 'Jaipur', contact: 'Ustad Nawab Ali', phone: '+91 94140 10016', rating: 4.8, reviews: 58, rate: '₹1,80,000 / show', events: 63, onTime: 97 },
  { id: 'vd17', name: 'Pandit Ramesh Sharma', category: 'Officiant', city: 'Jaipur', contact: 'Ramesh Sharma', phone: '+91 94140 10017', rating: 4.9, reviews: 65, rate: '₹21,000 / ceremony', events: 140, onTime: 100 },
  { id: 'vd18', name: 'Kagaz Invitations', category: 'Invitations', city: 'Jaipur', contact: 'Megha Sanghi', phone: '+91 94140 10018', rating: 4.4, reviews: 49, rate: '₹250 / card', events: 81, onTime: 90 },
  { id: 'vd19', name: 'Desert Echo Folk Artists', category: 'Entertainment', city: 'Jaisalmer', contact: 'Gazi Khan', phone: '+91 94140 10019', rating: 4.7, reviews: 40, rate: '₹90,000 / night', events: 52, onTime: 95 },
  { id: 'vd20', name: 'Brightline AV Solutions', category: 'AV & Staging', city: 'Jaipur', contact: 'Nitin Verma', phone: '+91 94140 10020', rating: 4.5, reviews: 72, rate: '₹2,20,000 / day', events: 90, onTime: 96 },
  { id: 'vd21', name: 'LightCraft Pyro & SFX', category: 'Lighting', city: 'Jaipur', contact: 'Sameer Gupta', phone: '+91 94140 10021', rating: 4.3, reviews: 34, rate: 'Cold pyro ₹12,000 / shot', events: 58, onTime: 93 },
  { id: 'vd22', name: 'Sea Breeze Decor Co.', category: 'Decor', city: 'Goa', contact: 'Ashwin Naik', phone: '+91 98220 10022', rating: 4.5, reviews: 52, rate: 'From ₹4,50,000 / event', events: 47, onTime: 95 },
  { id: 'vd23', name: 'Thar Camp Rentals', category: 'Tent & Furniture', city: 'Jaisalmer', contact: 'Sawai Singh', phone: '+91 94140 10023', rating: 4.4, reviews: 29, rate: 'Swiss tents ₹6,500 / night', events: 38, onTime: 94, rentalSupplier: true },
  { id: 'vd24', name: 'Blue City Cabs', category: 'Transport', city: 'Jodhpur', contact: 'Mukesh Bishnoi', phone: '+91 94140 10024', rating: 4.2, reviews: 31, rate: '₹3,800 / car / day', events: 66, onTime: 90 },
]
