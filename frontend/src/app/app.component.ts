import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  cvData = {
    name: '',
    mName: '',
    lName: '',
    age: '',
  };

  submitForm() {
    console.log(
      'Name:',
      this.cvData.name,
      this.cvData.mName,
      this.cvData.lName
    );

    console.log('Age:', this.cvData.age);
  }
}
