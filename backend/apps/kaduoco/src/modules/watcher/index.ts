import { ChangeStreamDocument, MongoClient, Db } from 'mongodb';

export class MongooseWatcher {
  private database: Db;
  constructor() {}

  public async initiate(): Promise<void> {
    const client = new MongoClient(process.env.MONGODB_URL, {});
    client.connect((error) => {
      if (error) {
        console.log('[Mongoose Watcher Error]', error);
        throw new Error('[Mongoose Watcher] Unable to start');
      }
      console.log('[Mongoose Watcher] database is now connected');
      this.database = client.db(process.env.MONGODB_DB_NAME);
      this.listenToAccountsCollection();
      this.listenToMessagesHeadsCollection();
    });
  }

  /**
   * @listenToAccountsCollection listen to every changes
   * */
  private async listenToAccountsCollection(): Promise<void> {
    const filter = [
      {
        $project: {
          fullDocument: 1,
          updateDescription: 1,
          operationType: 1,
        },
      },
    ];
    this.database
      .collection('accounts')
      .watch(filter, { fullDocument: 'updateLookup' })
      .on('change', async (data: ChangeStreamDocument) => {
        console.log(data);
        if (data.operationType === 'update' || data.operationType === 'insert') {
        }
      });
  }


  /**
   * @listenToMessagesHeadsCollection listen to every changes
   * */
  private async listenToMessagesHeadsCollection(): Promise<void> {
    const filter = [
      {
        $project: {
          fullDocument: 1,
          updateDescription: 1,
          operationType: 1,
        },
      },
    ];
    this.database
      .collection('messages-heads')
      .watch(filter, { fullDocument: 'updateLookup' })
      .on('change', async (data: ChangeStreamDocument) => {
        console.log(data);
        if (data.operationType === 'update' || data.operationType === 'insert') {
        }
      });
  }
}
