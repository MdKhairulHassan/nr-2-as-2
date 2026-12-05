export interface IEvent {
  title: string;
  description: string;
  category: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

// export const allowedFields: Record<string, string> = {
//   title: 'title',
//   description: 'description',
//   category: 'category',
//   date: 'date',
//   location: 'location',
//   total_seats: 'total_seats',
//   price: 'price',
// };