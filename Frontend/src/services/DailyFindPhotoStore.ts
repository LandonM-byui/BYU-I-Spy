export class DailyFindPhotoStore {
  private photo: string | null = null;

  save(photo: string): void {
    this.photo = photo;
  }

  getPhoto(): string | null {
    return this.photo;
  }

  hasPhoto(): boolean {
    return this.photo !== null;
  }

  logPhotoPresence(): void {
    if (this.hasPhoto()) {
      console.log('Photo stored: true');
    } else {
      console.log('Photo stored: false');
    }
  }
}
