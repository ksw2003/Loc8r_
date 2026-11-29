class OpeningTimes {
    days!: string;
    opening!: string;
    closing!: string;
    colsed!: string;
}
export class Review {
    author!: string;
    rating!: number;
    reviewText!: string;
}
export class Location {
  _id!: string;
  name!: string;
  distance!: number;
  address!: string;
  rating!: number;
  facilities!: string[];
  reviews!: any[];
  coords!: number[];
  openingTimes!: any[];
}
